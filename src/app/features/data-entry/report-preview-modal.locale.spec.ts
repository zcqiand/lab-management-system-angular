// 报告预览语种面镜像批（fn-ID: M03.F09.I03）——Accept-Language 头 + ORG_INFO 六语
// （2026-12-31 四仓镜像波③，正典=lab-nextjs 六语化批 v0.4.0-20261231：render 请求
// 始终带 Accept-Language=<当前 UI locale>（zh-CN 也带；templates/schema 两步不带），
// print 侧按头选模板语种；机构信息 ORG_INFO 本地常量六语化（译名用户批 2026-12-31），
// 模板机构栏随 UI 语种出对应译名，替换原 org 恒 null（机构字段留空）缺口。
// 与 nextjs 的差异仅在传输面：本仓 SPA 直连。angular 特有：locale 入组件 signal
// 依赖面（localeSignal() 读数进 constructor effect——弹窗开着切语种整链重跑，
// 对位 nextjs effect deps / vue watch 源 / react deps）。）
//
// 行为标准：
//  - 默认 zh-CN：render 请求头 Accept-Language: zh-CN 且 fields.jgmc=中文机构名
//  - setLocale("en") 后开弹窗：AL 头 en 且 jgmc=英文机构名
//  - 弹窗开着切 en：预览整链重跑，第二次 render 带新头与新 jgmc（locale 入依赖面）
// 网络全 mock：配方与 report-preview-modal.spec.ts 同款（TestBed provider 逐服务
// 打桩 + 全局 fetch stub 分流三端点，注释 L16-18 有现成形状），零真网。
import { TestBed, type ComponentFixture } from "@angular/core/testing";
import { provideZonelessChangeDetection } from "@angular/core";
import { waitFor } from "@testing-library/dom";
import { of } from "rxjs";
import { afterEach, beforeAll, beforeEach, describe, expect, vi } from "vitest";

import { SamplesService } from "../../../api/endpoints/samples/samples.service";
import { TestRecordsService } from "../../../api/endpoints/test-records/test-records.service";
import type { SampleReceipt } from "../../../api/endpoints/model/sampleReceipt";
import type { Sample } from "../../../api/endpoints/model/sample";
import { TOKEN_STORAGE_KEYS } from "../../../api/contracts";
import { DEFAULT_LOCALE, setLocale } from "../../../i18n";
import { fnTest } from "../../../../tests/fn";
import { ORG_INFO } from "./org-info";
import {
  loadReportNameTemplates,
  ReportPreviewModalComponent,
} from "./report-preview-modal";

vi.setConfig({ testTimeout: 20_000 });

const PILOT_BASENAME = "105_混凝土抗压强度检测报告";
const PRINT_BASE = "http://localhost:5215"; // backend-config getPrintApiUrl dev 值

// —— RN 主数据打桩：逐用例改行后 loadReportNameTemplates 重装载 ——
const reportNameRows: Array<Record<string, unknown>> = [];

/** 把当前 reportNameRows 重装载进组件仓（镜像 react initReportTemplateData）。 */
function reloadRn(): void {
  loadReportNameTemplates(reportNameRows as never);
}

// —— SDK（HttpClient 取数面）打桩：样品 / 检测记录两处（RN 主数据见上）——
const sampleRows: Array<Record<string, unknown>> = [];

// —— print 直连（全局 fetch）打桩：render 捕获 AL 头与载荷；templates/schema 捕获
// 全量 headers 面（断言 AL 头不外溢到非 render 步） ——
const RENDER_PDF_BYTES = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e]);
const SCHEMA_KEYS = ["jgmc", "bgmc", "wtdw", "bgbh", "p0_ybbh", "p0_kyqd0"];
let renderBodies: Array<{ templateCode: unknown; fields: Record<string, unknown> }> = [];
/** 仅 render 请求的 Accept-Language 值（逐次 push）。 */
let alHeaders: Array<string | null> = [];
/** templates / schema 请求的 headers 全量键面（断言无 Accept-Language）。 */
let nonRenderHeaderKeys: Array<string[]> = [];
let manifestRows: Array<{ code: string; fileName: string }> = [];

function installPrintFetchStub(): void {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const path = url.startsWith(PRINT_BASE) ? url.slice(PRINT_BASE.length) : url;
      const headerKeys = Object.keys(
        (init?.headers as Record<string, string> | undefined) ?? {},
      );
      if (path === "/api/print/templates") {
        nonRenderHeaderKeys.push(headerKeys);
        return new Response(JSON.stringify(manifestRows), {
          headers: { "Content-Type": "application/json" },
        });
      }
      if (path.startsWith("/api/print/templates/") && path.endsWith("/schema")) {
        const code = path.split("/")[3]!;
        nonRenderHeaderKeys.push(headerKeys);
        return new Response(JSON.stringify({ code, fieldKeys: SCHEMA_KEYS }), {
          headers: { "Content-Type": "application/json" },
        });
      }
      if (path === "/api/print/render") {
        alHeaders.push(
          (init?.headers as Record<string, string> | undefined)?.["Accept-Language"] ??
            null,
        );
        renderBodies.push(JSON.parse(String(init?.body)) as never);
        return new Response(RENDER_PDF_BYTES as unknown as BodyInit, {
          headers: { "Content-Type": "application/pdf" },
        });
      }
      throw new Error(`print fetch stub 未覆盖的 URL：${url}`);
    }),
  );
}

// jsdom 不实现 URL.createObjectURL/revokeObjectURL——挂可观察 mock。
let blobCounter = 0;
beforeAll(() => {
  const urlCtor = URL as unknown as {
    createObjectURL?: (b: Blob) => string;
    revokeObjectURL?: (u: string) => void;
  };
  urlCtor.createObjectURL = () => `blob:mock-${++blobCounter}`;
  urlCtor.revokeObjectURL = () => {};
});

function receipt(categoryCode: string): SampleReceipt {
  return {
    id: "rc-pdf-1",
    contractId: "c-1",
    commissionCode: "WT-PDF-001",
    commissionDate: "2026-11-30",
    categoryCode,
    receivedBy: "实验员",
    sampleSource: "施工送检",
    testCategory: "委托检验",
    flowStatus: "data_entry",
    flowHistory: [],
    createdAt: "2026-11-30T00:00:00Z",
    updatedAt: "2026-11-30T00:00:00Z",
  } as unknown as SampleReceipt;
}

function sample(): Sample {
  return {
    id: "s-pdf-1",
    sampleCode: "YB-PDF-1",
    receiptId: "rc-pdf-1",
    ext: {},
  } as unknown as Sample;
}

/** 置默认场景：试点 RN（105 登记面内）+ 单样品 + print manifest 命中。 */
function seedPilotScenario(): void {
  reportNameRows.length = 0;
  sampleRows.length = 0;
  renderBodies = [];
  alHeaders = [];
  nonRenderHeaderKeys = [];
  manifestRows = [{ code: "105", fileName: `${PILOT_BASENAME}.pdf` }];
  reportNameRows.push({
    code: "RN-105-1",
    name: "混凝土抗压强度",
    fullName: "混凝土抗压强度检测报告",
    templatePath: `${PILOT_BASENAME}.docx`,
  });
  reloadRn();
  sampleRows.push(sample() as unknown as Record<string, unknown>);
}

/** 离线挂弹窗：SDK 逐服务 useValue 打桩（provider 覆盖 providedIn:root），零真网。 */
async function mount(
  receiptRow: SampleReceipt,
): Promise<ComponentFixture<ReportPreviewModalComponent>> {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    imports: [ReportPreviewModalComponent],
    providers: [
      provideZonelessChangeDetection(),
      {
        provide: SamplesService,
        useValue: {
          samplesListSamples: () => of({ items: [...sampleRows] }),
          samplesUpdateSampleExt: () => of({}),
        },
      },
      {
        provide: TestRecordsService,
        useValue: { testRecordsListTestRecords: () => of({ items: [] }) },
      },
    ],
  });
  const fixture = TestBed.createComponent(ReportPreviewModalComponent);
  fixture.componentRef.setInput("open", true);
  fixture.componentRef.setInput("receipt", receiptRow);
  fixture.detectChanges();
  return fixture;
}

/** 等首个 render 落地（iframe 挂 blob URL）。 */
async function untilPreviewIframe(
  fixture: ComponentFixture<ReportPreviewModalComponent>,
): Promise<void> {
  await waitFor(() => {
    fixture.detectChanges();
    const iframe = document.querySelector('iframe[title="报告预览 PDF"]');
    expect(iframe, "PDF 分支应渲染预览 iframe").toBeTruthy();
    expect((iframe as HTMLIFrameElement).src).toMatch(/^blob:/);
  });
}

// 本文件创建的 fixture——locale 已入组件依赖面，泄漏未销毁的组件会在下一用例
// setLocale 时重跑渲染污染共享捕获数组（③首渲计数污染，vue/react 仓同款教训），
// afterEach 必须全部销毁。
const fixtures: Array<ComponentFixture<ReportPreviewModalComponent>> = [];

beforeEach(() => {
  installPrintFetchStub();
  seedPilotScenario();
  // 直连 Bearer 与拦截器同源：预置 token
  localStorage.setItem(TOKEN_STORAGE_KEYS.accessToken, "jwt-test-token");
  // 语种状态回默认（i18n 内核模块态跨用例存活）
  setLocale(DEFAULT_LOCALE);
});

afterEach(() => {
  for (const f of fixtures.splice(0)) f.destroy();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  TestBed.resetTestingModule();
  setLocale(DEFAULT_LOCALE);
});

describe("ReportPreviewModal 语种面（M03.F09.I03 镜像批）", () => {
  fnTest(
    ["M03.F09.I03"],
    "默认 zh-CN：render 请求带 Accept-Language: zh-CN 且 jgmc 为中文机构名；templates/schema 不带该头",
    async () => {
      const fixture = await mount(receipt("RN-105-1"));
      fixtures.push(fixture);
      await untilPreviewIframe(fixture);

      expect(renderBodies.length).toBeGreaterThanOrEqual(1);
      expect(alHeaders[0]).toBe("zh-CN");
      // zh-CN 值保真：原单例值逐字（勿重译）
      expect(ORG_INFO["zh-CN"].orgName).toBe("中国建筑检测中心");
      expect(renderBodies[0]!.fields["jgmc"]).toBe(ORG_INFO["zh-CN"].orgName);
      // AL 头不外溢：templates/schema 请求头键面无 Accept-Language
      expect(nonRenderHeaderKeys.length).toBeGreaterThanOrEqual(2);
      expect(nonRenderHeaderKeys.every((keys) => !keys.includes("Accept-Language"))).toBe(
        true,
      );
    },
  );

  fnTest(
    ["M03.F09.I03"],
    "setLocale('en') 后开弹窗：AL 头 en 且 jgmc 为英文机构名",
    async () => {
      setLocale("en");
      const fixture = await mount(receipt("RN-105-1"));
      fixtures.push(fixture);
      await untilPreviewIframe(fixture);

      expect(renderBodies.length).toBeGreaterThanOrEqual(1);
      expect(alHeaders[0]).toBe("en");
      expect(renderBodies[0]!.fields["jgmc"]).toBe("China Building Testing Center");
    },
  );

  fnTest(
    ["M03.F09.I03"],
    "弹窗开着切 en：预览整链重跑，第二次 render 带新头与新 jgmc（locale 入依赖面）",
    async () => {
      const fixture = await mount(receipt("RN-105-1"));
      fixtures.push(fixture);
      await untilPreviewIframe(fixture);
      expect(renderBodies.length).toBe(1);

      setLocale("en");
      await waitFor(() => {
        fixture.detectChanges();
        expect(renderBodies.length).toBeGreaterThanOrEqual(2);
      });

      expect(alHeaders[1]).toBe("en");
      expect(renderBodies[1]!.fields["jgmc"]).toBe("China Building Testing Center");
    },
  );
});
