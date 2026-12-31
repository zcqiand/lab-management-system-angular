// 报告预览：print 渲染服务 SPA 直连唯一路径（M03.F09.I03 关联链）。
// 移植自 lab-management-system-react/src/features/data-entry/ReportPreviewModal.tsx
//（fc6c504，镜像 nextjs 7262ce0「模板交给 print」裁定，2026-12-07 移植批）。
// 渲染链演化史：docx-preview 浏览器渲染（已退役）→ print 渲染服务 SPA 直连唯一
// 路径。print 侧 CORS 白名单放行本仓 origin（print 批 8a63d0d + e742dfa，
// LAB_CORS_ALLOWED_ORIGINS），浏览器跨域直连三步链：
//   ① GET {print}/api/print/templates 清单反查 templateCode（manifest 无登记 →
//      显式「模板未登记」，禁按数字前缀推导兜底——ADR-0019 同款 fail-fast 口径）
//   ② GET {print}/api/print/templates/{code}/schema 取 fieldKeys → flat 投影
//      （schema 键全集覆盖，400 FIELD_SCHEMA_MISMATCH 对称差在消费侧先清零）
//   ③ POST {print}/api/print/render {templateCode, fields} → application/pdf blob
// 错误面：print 不可达/5xx/体不可解析 → 显式「打印服务不可达」；print 语义错误体
//（{code,message}，401/403/400/404）message 原样上浮弹窗。
// 与 nextjs 的差异仅在传输面：nextjs 走同源 /api/print 薄代理，本仓 SPA 直连
//（URL 前缀 getPrintApiUrl()），三步链与错误语义逐字对齐 react。
//
// angular 形态差异：
//   - react apiClient promise → orval service Observable（firstValueFrom）；
//     响应体无 {data} 包装，直接 `items`（react `r.data.items`）。
//   - use<X>State → signal；useEffect [open, receipt] → constructor effect
//     （onCleanup 承担 react cleanup：cancelled 旗标 + blob URL revoke）。
//   - useRef<HTMLIFrameElement> → viewChild；RN 主数据 = 构建期 generated JSON
//     静态 import（react 走 initReportTemplateData SDK 装载，语义等价：同源
//     shared 种子的构建期快照）。
//   - 组件常驻（宿主 mat-dialog 控制），effect 内 open()/receipt() 双依赖同语义。
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { firstValueFrom } from "rxjs";
import { catchError, map, of } from "rxjs";

import { SamplesService } from "../../../api/endpoints/samples/samples.service";
import { TestRecordsService } from "../../../api/endpoints/test-records/test-records.service";
import type { SampleReceipt } from "../../../api/endpoints/model/sampleReceipt";
import type { Sample } from "../../../api/endpoints/model/sample";
import type { TestRecord } from "../../../api/endpoints/model/testRecord";
import generatedReportNames from "@/data/generated/inspection-report-name.json";
import { getPrintApiUrl } from "../../../api/backend-config";
import { TOKEN_STORAGE_KEYS } from "../../../api/contracts";
import { PDF_TEMPLATES } from "../../../data/templates/manifests";
import {
  assembleReport,
  flattenForDocx,
  resolveTemplateCode,
  type PrintTemplateManifestItem,
} from "./report-template-data";
import { ORG_INFO, type OrgInfo } from "./org-info";
import { localeSignal, type Locale } from "../../../i18n";
import {
  SampleExtFieldsModalComponent,
  type ExtFieldDefLike,
} from "./sample-ext-fields-modal";

/** 报告编号(RN) 行集 + templatePath 索引（可变模块仓，loadReportNameTemplates 装载）。
 *  生产=构建期 generated JSON 快照装载一次；测试逐用例重装载镜像 react
 *  initReportTemplateData 的运行时装载语义（react 是 SDK 运行时取数，angular 是
 *  构建期静态 import——JSON 模块 vi.mock 不生效（2026-12-07 探针实锤：JSON 模块
 *  绕过 mock 注册表），装载函数是唯一可写缝，语义等价）。 */
let RN_ROWS: Array<{
  code: string;
  templatePath?: string;
  extFields?: ExtFieldDefLike[];
}> = [];
let RN_TEMPLATE_INDEX: Record<string, string> = {};

/** （重）装载 RN 主数据：重建 templatePath 索引与行集（run 的 extFields 查询共用）。 */
export function loadReportNameTemplates(
  rows: ReadonlyArray<{
    code: string;
    templatePath?: string;
    extFields?: ExtFieldDefLike[];
  }>,
): void {
  RN_ROWS = [...rows];
  RN_TEMPLATE_INDEX = Object.fromEntries(
    rows.filter((r) => r.templatePath).map((r) => [r.code, r.templatePath as string]),
  );
}
loadReportNameTemplates(generatedReportNames);

/** 报告编号(RN) → 模板登记判定（有无 templatePath）。
 *  RN 主数据（templatePath）= 构建期 generated JSON 快照经装载函数入仓（react
 *  initReportTemplateData 同源）。无 templatePath 的类别返回 null → 组件走
 *  「暂无报告模板」分支。导出供测试断言 URL 直构行为。 */
export function pickTemplateUrl(categoryCode: string): string | null {
  const fname = RN_TEMPLATE_INDEX[categoryCode];
  return fname ? `/templates/${encodeURIComponent(fname)}` : null;
}

const PRINT_SERVICE_UNREACHABLE = "打印服务不可达";

/** 带登录 token 的 print 直连 fetch（Bearer 与 http 拦截器同源：契约 key lab.accessToken）。 */
function printFetch(url: string, init?: RequestInit): Promise<Response> {
  let token: string | null = null;
  try {
    token = localStorage.getItem(TOKEN_STORAGE_KEYS.accessToken);
  } catch {
    token = null;
  }
  return fetch(`${getPrintApiUrl()}${url}`, {
    ...init,
    headers: {
      ...(init?.headers as Record<string, string> | undefined),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
}

/** print 响应非 2xx → Error：5xx 或体不可解析 = 「打印服务不可达」；
 * print 语义错误体（{code,message}）message 原样上浮。 */
async function assertPrintOk(res: Response): Promise<void> {
  if (res.ok) return;
  let body: { message?: unknown } | null = null;
  try {
    body = (await res.json()) as { message?: unknown };
  } catch {
    body = null;
  }
  if (res.status >= 500 || !body || typeof body.message !== "string") {
    throw new Error(PRINT_SERVICE_UNREACHABLE);
  }
  throw new Error(body.message);
}

/** render 载荷三步链：manifest 反查 templateCode → schema fieldKeys → flat 投影 →
 *  POST render 成品 PDF Blob。取消语义：createObjectURL 归调用方在 isCancelled
 *  复核之后做——本函数只取字节，被取消的旧 run 不得产出 blob URL（竞态防覆盖）。
 *  isCancelled 贯穿全 await 链；中途取消返回 null。 */
async function renderPdfViaPrintService(opts: {
  basename: string;
  flat: Record<string, unknown>;
  locale: string;
  isCancelled: () => boolean;
}): Promise<Blob | null> {
  const manifestRes = await printFetch("/api/print/templates");
  await assertPrintOk(manifestRes);
  const manifest = (await manifestRes.json()) as PrintTemplateManifestItem[];
  const templateCode = resolveTemplateCode(`${opts.basename}.docx`, manifest);
  if (!templateCode) throw new Error("模板未登记");
  if (opts.isCancelled()) return null;

  const schemaRes = await printFetch(
    `/api/print/templates/${encodeURIComponent(templateCode)}/schema`,
  );
  await assertPrintOk(schemaRes);
  const schema = (await schemaRes.json()) as { fieldKeys?: unknown };
  const fieldKeys = Array.isArray(schema.fieldKeys)
    ? schema.fieldKeys.filter((k): k is string => typeof k === "string")
    : [];

  // flat → fields 投影：schema 键全集覆盖（不多不少）；flat 缺键落空串
  //（flattenForDocx 的「—」兜底只在 flat 有键时生效）
  const fields: Record<string, string> = {};
  for (const key of fieldKeys) {
    const v = opts.flat[key];
    fields[key] =
      typeof v === "string" ? v : v === undefined || v === null ? "" : String(v);
  }

  const renderRes = await printFetch("/api/print/render", {
    method: "POST",
    // Accept-Language：print 侧按头选模板语种（四仓镜像批 2026-12-31，
    // 正典=lab-nextjs v0.4.0-20261231；仅 render 步带，templates/schema 不带）
    headers: { "Content-Type": "application/json", "Accept-Language": opts.locale },
    body: JSON.stringify({ templateCode, fields }),
  });
  await assertPrintOk(renderRes);
  if (opts.isCancelled()) return null;
  return renderRes.blob();
}

/** 模板登记面判定：RN templatePath 的 basename 在 PDF_TEMPLATES 登记（名单=
 * print 仓 TemplateRegistry 一一对应）→ 返回 basename，否则 null。
 * docx 退役后 null 不落 docx 分支，而是显式报错「模板未登记」。 */
function registeredBasename(categoryCode: string): string | null {
  const fname = RN_TEMPLATE_INDEX[categoryCode];
  const basename = fname ? fname.replace(/\.docx$/, "") : null;
  return basename && PDF_TEMPLATES.includes(basename) ? basename : null;
}

@Component({
  selector: "app-report-preview-modal",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SampleExtFieldsModalComponent],
  template: `
    <div class="fixed inset-0 bg-black/40 flex items-center justify-center z-70 p-4">
      <!-- 打印样式：A4 零边距，仅 #report-print-wrap 可见。
           PDF 分支（唯一形态）：report-print-wrap = iframe 绝对定位 wrapper。 -->
      <div
        class="bg-white rounded-lg shadow-xl w-full max-w-5xl max-h-[94vh] min-h-[70vh] flex flex-col"
      >
        <header class="flex items-center justify-between px-5 py-3 border-b">
          <h2 class="text-base font-semibold">
            报告预览{{ receipt().commissionCode ? " — " + receipt().commissionCode : "" }}
          </h2>
          <button
            type="button"
            (click)="closed.emit()"
            class="text-gray-400 hover:text-gray-600 text-xl leading-none"
          >
            ×
          </button>
        </header>

        @if (noTemplate()) {
          <div class="p-10 text-center text-gray-500">
            当前报告类别（{{ receipt().categoryCode || "—" }}）暂无报告模板。
            <br />
            模板版式与 AcroForm 域归 print 渲染服务登记面（PDF_TEMPLATES 与 print 仓
            TemplateRegistry 一一对应），增删模板先落 print 仓再回前端改名单。
          </div>
        } @else {
          @if (error(); as err) {
            <div class="px-5 py-2 text-sm text-red-600 bg-red-50">{{ err }}</div>
          }

          <!-- PDF 预览数据区：docx 退役后只有 iframe 一个形态（加载态行内提示，
               报错态红条在门控外，报错态数据区无正文）。 -->
          <div class="relative flex-1 min-h-0">
            @if (loading()) {
              <div class="text-sm text-gray-500 p-4">生成预览中...</div>
            }
            @if (!loading() && pdfUrl()) {
              <!-- 成品 PDF 直接 iframe 贴满数据区；wrapper 绝对定位 inset-0
                   填充包含块，不依赖百分比高度链。 -->
              <div id="report-print-wrap" class="absolute inset-0 bg-white">
                <iframe
                  [src]="trustedPdfUrl()!"
                  title="报告预览 PDF"
                  class="block"
                  style="width: 100%; height: 100%; border: none"
                ></iframe>
              </div>
            }
            <!-- 非 loading 非 pdfUrl = 报错态：红条已在门控外展示，数据区无正文 -->
            @if (pdfUrl()) {
              <!-- 打印专用 iframe：与预览 iframe 同 blob 但独立节点。
                   不用 display:none——Chrome 对其 contentWindow.print() 会静默失败；
                   visibility:hidden + 1px 固定定位是稳妥形状（可打印且不可见）。 -->
              <iframe
                #printIframe
                [src]="trustedPdfUrl()!"
                title="报告打印 PDF"
                aria-hidden="true"
                tabindex="-1"
                style="position: fixed; right: 0; bottom: 0; width: 1px; height: 1px; opacity: 0; border: none; visibility: hidden"
              ></iframe>
            }
          </div>

          <footer
            class="flex items-center justify-end gap-2 px-5 py-3 border-t bg-gray-50"
          >
            <button
              type="button"
              (click)="closed.emit()"
              class="px-4 py-1.5 text-sm border rounded hover:bg-gray-100"
            >
              关闭
            </button>
            <button
              type="button"
              (click)="print()"
              class="px-4 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              打印
            </button>
          </footer>
        }
      </div>
      <app-sample-ext-fields-modal
        [open]="extModalOpen()"
        [extFields]="extDraftFields()"
        [initialExt]="extDraftReady() ?? undefined"
        [loading]="loading()"
        (submitted)="handleExtSubmit($event)"
        (cancelled)="extModalOpen.set(false)"
      />
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      /* 打印：A4 零边距，仅 #report-print-wrap 可见（react <style> 注入同语义）。 */
      @media print {
        @page {
          size: A4;
          margin: 0;
        }
        body * {
          visibility: hidden;
        }
        #report-print-wrap,
        #report-print-wrap * {
          visibility: visible;
        }
        #report-print-wrap {
          position: fixed;
          left: 0;
          top: 0;
          margin: 0;
          padding: 0;
          box-shadow: none !important;
        }
      }
    `,
  ],
})
export class ReportPreviewModalComponent {
  readonly open = input(false);
  readonly receipt = input.required<SampleReceipt>();
  readonly closed = output<void>();

  // 语种面（四仓镜像批 2026-12-31）：报告预览的 AL 头与 ORG_INFO 机构名随 UI 语种；
  // localeSignal() 读数进 constructor effect 依赖面（弹窗开着切语种 → 预览整链
  // 重跑，对位 nextjs effect deps / vue watch 源 / react deps）。
  private readonly locale = localeSignal();

  private readonly samplesApi = inject(SamplesService);
  private readonly recordsApi = inject(TestRecordsService);
  /** blob: URL 过 iframe [src] 绑定须经 sanitizer 信任（Angular 安全语义，react 无此环节）。 */
  private readonly sanitizer = inject(DomSanitizer);

  /** 打印专用 iframe（PDF 分支）：随 pdfUrl 挂载，打印钮分流到 contentWindow.print() */
  private readonly printIframe = viewChild<ElementRef<HTMLIFrameElement>>("printIframe");

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly noTemplate = signal(false);
  // PDF 分支产物 blob URL：iframe 展示；重渲染/关闭时 revoke 防泄漏。
  // trustedPdfUrl = sanitizer 信任副本（模板 [src] 绑定用；raw 值留 revoke/打印判定）。
  readonly pdfUrl = signal<string | null>(null);
  readonly trustedPdfUrl = signal<SafeResourceUrl | null>(null);
  private pdfUrlRef: string | null = null;
  // 类别级扩展属性补录弹窗（M03.F01.I07）：当 reportName.extFields 非空且当前样品
  // 未覆盖对应 key 时，先弹补录窗，提交后再渲染预览。
  readonly extModalOpen = signal(false);
  readonly extDraftReady = signal<Record<string, string> | null>(null);
  readonly extDraftSample = signal<Sample | null>(null);
  readonly extDraftFields = signal<ExtFieldDefLike[]>([]);

  /** run 令牌：open/receipt 变化重入时作废旧异步链（react cancelled flag 同语义）。
   *  renderPdfViaPrintService 内部多段 await（print 直连链）期间 effect 可能已重跑
   *  ——cleanup 已 revoke 且新 run 在途，旧 run 完成后若仍 setPdfBlobUrl 会 revoke
   *  掉新 run 的 blob 并把**错误单据**的预览静默展示。因此每个 await 之后、
   *  setPdfBlobUrl 之前都查取消；取消即静默放弃（属取消语义，非兜底）。 */
  private runToken = 0;

  constructor() {
    // blob URL 销毁面：DestroyRef.onDestroy 挂 revoke——effect cleanup 在 zoneless
    // TestBed 环境不冲洗（2026-12-07 探针实锤：重跑/destroy/tick/whenStable 四面
    // 均不落），destroy 面必须走 DestroyRef 才有确定性；effect cleanup 保留作
    // effect 重跑（换单/开关重入）面的 revoke（react effect cleanup 同语义）。
    inject(DestroyRef).onDestroy(() => this.revokePdfUrl());
    effect(() => {
      const receipt = this.receipt();
      const open = this.open();
      const locale = this.locale(); // 语种入依赖面：切语种触发整链重跑
      const token = ++this.runToken;
      if (open && receipt) {
        void this.run(receipt, locale, token);
      }
      // blob URL 生命周期：effect 重跑（换单）或弹窗关闭时 revoke，
      // 防 blob 泄漏（下一次渲染会 createObjectURL 新 URL）
      //（react effect cleanup 同语义：cleanup fn 置 cancelled + revoke）。
      return () => {
        this.runToken++; // 旧 run 作废旗标（react cancelled = true）
        this.revokePdfUrl();
      };
    });
  }

  /** setPdfBlobUrl：revoke 旧 URL 后挂新（react useCallback setPdfBlobUrl 同语义）。 */
  private setPdfBlobUrl(url: string): void {
    if (this.pdfUrlRef) URL.revokeObjectURL(this.pdfUrlRef);
    this.pdfUrlRef = url;
    this.pdfUrl.set(url);
    this.trustedPdfUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(url));
  }

  private revokePdfUrl(): void {
    if (this.pdfUrlRef) URL.revokeObjectURL(this.pdfUrlRef);
    this.pdfUrlRef = null;
    this.pdfUrl.set(null);
    this.trustedPdfUrl.set(null);
  }

  // 打印分流：PDF 分支 → 打印专用 iframe 的 contentWindow.print()
  //（iframe 随 pdfUrl 常驻挂载，点击时其文档早已加载完）。docx 退役后 PDF 是
  // 唯一预览形态：pdfUrl 未就绪（加载中/报错）时打印钮无事可做，直接放弃
  //（不降级整页 window.print——那会把弹窗外壳整页打出来）。
  print(): void {
    const pdfUrl = this.pdfUrl();
    if (!pdfUrl) return;
    const win = this.printIframe()?.nativeElement.contentWindow;
    // contentWindow 缺失是异常态（iframe 随 pdfUrl 常驻挂载）——报错并放弃，
    // 不静默降级 window.print()
    if (!win) {
      console.error(
        "打印分流失败：PDF 预览已就绪但打印 iframe 的 contentWindow 缺失，已放弃打印（不降级整页打印）",
        { pdfUrl },
      );
      return;
    }
    win.print();
  }

  private async run(
    receipt: SampleReceipt,
    locale: Locale,
    token: number,
  ): Promise<void> {
    const cancelled = (): boolean => token !== this.runToken;
    this.error.set(null);
    this.loading.set(true);
    try {
      // 登记面判定：templatePath 无 → 「暂无报告模板」；有但 PDF_TEMPLATES 未登记 →
      // renderPreview 显式报「模板未登记」（docx 退役，无第三条路径）。
      const templateUrl = pickTemplateUrl(receipt.categoryCode);
      if (!templateUrl) {
        this.noTemplate.set(true);
        this.loading.set(false);
        return;
      }
      this.noTemplate.set(false);
      // 样品并发拉取；检测记录按样品归集（见 recordsOfSamples）。
      // per-locale 机构信息（四仓镜像批 2026-12-31）：契约无 org-info 端点——
      // 本地常量随 UI 语种出对应译名，模板机构栏不再留空（见 org-info.ts 头注释）。
      const org: OrgInfo = ORG_INFO[locale];
      const samples = await firstValueFrom(
        this.samplesApi
          .samplesListSamples({ receiptId: receipt.id, page: 1, pageSize: 100 })
          .pipe(
            map((r) => r.items ?? []),
            catchError(() => of([] as Sample[])),
          ),
      );
      if (cancelled()) return;
      const records = await this.recordsOfSamples(samples.map((s) => s.id));
      if (cancelled()) return;

      // 类别级扩展属性补录决策：当前类别若有 extFields 且首个样品未覆盖，
      // 弹窗先开；保存后再继续渲染。
      // 种子 JSON 的 extFields 条目可能省略 type（契约 ExtFieldDef.type 必填），
      // 边界处归一为 "text"（与 SampleExtFieldsModal 的 `f.type ?? "text"` 同语义）。
      const rname = RN_ROWS.find((r) => r.code === receipt.categoryCode);
      const extFields: ExtFieldDefLike[] = rname?.extFields ?? [];
      const firstSample = samples[0] ?? null;
      const needExt =
        extFields.length > 0 &&
        !!firstSample &&
        extFields.some(
          (f) => f.source !== "receipt" && !(firstSample.ext && firstSample.ext[f.key]),
        );
      if (needExt && firstSample) {
        this.extDraftFields.set(extFields);
        this.extDraftSample.set(firstSample);
        this.extDraftReady.set(firstSample.ext ?? {});
        this.extModalOpen.set(true);
        this.loading.set(false);
        return;
      }

      await this.renderPreview({
        categoryCode: receipt.categoryCode,
        samples,
        records,
        org,
        locale,
        receipt,
        isCancelled: cancelled,
      });
    } catch (e: unknown) {
      if (!cancelled()) this.error.set(e instanceof Error ? e.message : "预览失败");
    } finally {
      if (!cancelled()) this.loading.set(false);
    }
  }

  /** 按样品归集检测记录——契约 list 端点只支持 sampleId/parameterCode 过滤
   *  （无 receiptId 参数），对样品集合逐个取再合并。 */
  private async recordsOfSamples(sampleIds: string[]): Promise<TestRecord[]> {
    const pages = await Promise.all(
      sampleIds.map((id) =>
        firstValueFrom(
          this.recordsApi
            .testRecordsListTestRecords({ sampleId: id, page: 1, pageSize: 200 })
            .pipe(
              map((p) => p?.items ?? []),
              catchError(() => of([] as TestRecord[])),
            ),
        ),
      ),
    );
    return pages.flatMap((p) => p);
  }

  /** 预览渲染：print 渲染服务唯一路径（SPA 直连）。
   *  模板面（版式/AcroForm）归 print 仓 TemplateRegistry；前端只装数据。
   *  当前报告类别无模板或未登记时，显式提示。 */
  private async renderPreview({
    categoryCode,
    samples,
    records,
    org,
    locale,
    receipt: rcpt,
    isCancelled,
  }: {
    categoryCode: string;
    samples: Sample[];
    records: TestRecord[];
    org: OrgInfo | null;
    locale: string;
    receipt: SampleReceipt;
    isCancelled: () => boolean;
  }): Promise<void> {
    if (isCancelled()) return;
    // 预览合成：模板（103/104/110 等）的「样品名称」cell 来自 sample.sampleName，
    // 但用户在样品管理里实际录入的是 型号 / 等级 / 牌号（sample.model/grade/brand），
    // 这两个字段对不上 → 预览跟数据录入「压根不匹配」。
    // 这里把首样品的 sampleName 合成成 `${model} ${grade} ${brand}`，
    // 优先取 sample.ext.sampleModel/sampleGrade/sampleBrand（extFields 补录的），
    // 再回退到 sample 内建字段，最后才用 sampleName 原值。
    // 不改 DB；只改本次预览用的内存对象。
    const displaySamples = applyComposedSampleName(samples);
    const data = assembleReport({ receipt: rcpt, samples: displaySamples, records, org });
    const basename = registeredBasename(categoryCode);
    // docx 退役（2026-12-03 镜像 nextjs「模板交给 print」裁定）：登记面外模板显式报错，
    // 禁静默降级——docx 文件已删，此路径无渲染手段（ADR-0019 同款 fail-fast 口径）。
    if (!basename) throw new Error("模板未登记");
    const flat = flattenForDocx(categoryCode, basename, data, displaySamples, records);
    // 成品 PDF 由 print 渲染服务产出，浏览器跨域直连取 blob；flat（数据装配单一
    // 来源）投影到 schema fieldKeys 后作 fields 载荷。
    const blob = await renderPdfViaPrintService({
      basename,
      flat: flat as Record<string, unknown>,
      locale,
      isCancelled,
    });
    if (isCancelled() || !blob) return;
    this.setPdfBlobUrl(URL.createObjectURL(blob));
  }

  // 补录提交：合并 ext → 调 PUT /api/samples/:id/ext → 用合并后的 samples 重新渲染。
  protected async handleExtSubmit(mergedExt: Record<string, string>): Promise<void> {
    const target = this.extDraftSample();
    if (!target) {
      this.extModalOpen.set(false);
      return;
    }
    try {
      this.loading.set(true);
      await firstValueFrom(
        this.samplesApi.samplesUpdateSampleExt(target.id, { ext: mergedExt }),
      );
      const updatedSamples: Sample[] = [{ ...target, ext: mergedExt }];
      const categoryCode = this.receipt().categoryCode;
      const locale = this.locale();
      // 登记面外模板不重渲染（docx 退役，显式报错语义同 run()）。
      if (!registeredBasename(categoryCode)) {
        this.extModalOpen.set(false);
        this.noTemplate.set(true);
        return;
      }
      // 重新拉一次该样品的 records；org 同样 per-locale（见 run() 注释）。
      const records = await this.recordsOfSamples(updatedSamples.map((s) => s.id));
      await this.renderPreview({
        categoryCode,
        samples: updatedSamples,
        records,
        org: ORG_INFO[locale],
        locale,
        receipt: this.receipt(),
        isCancelled: (): boolean => false,
      });
      this.extModalOpen.set(false);
    } catch (e: unknown) {
      this.error.set(e instanceof Error ? e.message : "保存补录失败");
    } finally {
      this.loading.set(false);
    }
  }
}

/**
 * 预览用：把首个样品的 `sampleName` 合成成 `${model} ${grade} ${brand}`，
 * 直接取 `Sample.model/grade/brand`（SampleManagerModal 已收集）。
 * 兼容：若 ext 仍残留旧 extFields 补录值（sampleModel/sampleGrade/sampleBrand），
 * 优先 ext（历史数据迁移期）。不改 DB；只改本次预览用的内存对象。
 */
export function applyComposedSampleName(samples: Sample[]): Sample[] {
  if (samples.length === 0) return samples;
  const s0 = samples[0]!;
  const ext = (s0 as unknown as { ext?: Record<string, string> }).ext ?? {};
  // noPropertyAccessFromIndexSignature（angular 侧比 react 严）：索引签名走方括号。
  const model = ext["sampleModel"] ?? s0.model ?? "";
  const grade = ext["sampleGrade"] ?? s0.grade ?? "";
  const brand = ext["sampleBrand"] ?? s0.brand ?? "";
  const composed = [model, grade, brand].filter((p) => p.trim() !== "").join(" ");
  if (!composed) return samples;
  const updated: Sample = { ...s0, sampleName: composed } as Sample;
  return [updated, ...samples.slice(1)];
}
