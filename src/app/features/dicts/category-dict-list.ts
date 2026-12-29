// M04.F06-F09 型号/规格/等级/牌号 4 码表通用页 — 移植自
// lab-management-system-react/src/features/dicts/CategoryDictList.tsx
//（REQ-2026-031 L-T2，行为 1:1；dnd-kit → @angular/cdk/drag-drop，
// ConfirmModal → MatDialog，toast → error 条/弹窗内错误）。
//
// 形状：左侧检测项目树（一级）+ 右侧可拖拽排序的列表。
// 拖拽行后并行 PUT 持久化 sortOrder（code 寻址）；新建项 sortOrder 后端续号。
// orval catalog tag（code 主键：PUT/DELETE /api/catalog/{resource}/{code}）。
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  OnInit,
  signal,
} from "@angular/core";
import { FormsModule } from "@angular/forms";
import {
  CdkDrag,
  CdkDragDrop,
  CdkDragHandle,
  CdkDropList,
  moveItemInArray,
} from "@angular/cdk/drag-drop";
import { MatButtonModule } from "@angular/material/button";
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from "@angular/material/dialog";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatSelectModule } from "@angular/material/select";
import { firstValueFrom, Observable } from "rxjs";

import { PageLoadingComponent } from "../../ui/page-loading.component";
import { t } from "../../../i18n";
import { InspectionCatalogService } from "../../../api/endpoints/inspection-catalog/inspection-catalog.service";
import { InspectionDictionaryService } from "../../../api/endpoints/inspection-dictionary/inspection-dictionary.service";
import { compactParams } from "../../../api/params";
import type { InspectionBrand } from "../../../api/endpoints/model/inspectionBrand";
import type { InspectionGrade } from "../../../api/endpoints/model/inspectionGrade";
import type { InspectionModel } from "../../../api/endpoints/model/inspectionModel";
import type { InspectionObject } from "../../../api/endpoints/model/inspectionObject";
import type { InspectionSpecialty } from "../../../api/endpoints/model/inspectionSpecialty";
import type { SpecialtyObjectLink } from "../../../api/endpoints/model/specialtyObjectLink";
import type { InspectionSpec } from "../../../api/endpoints/model/inspectionSpec";
import type { CreateCatalogEntryRequest } from "../../../api/endpoints/model/createCatalogEntryRequest";
import { getLocale } from "../../../i18n";
import { pickI18n } from "../../../i18n/pick-i18n";
import type { UpdateCatalogEntryRequest } from "../../../api/endpoints/model/updateCatalogEntryRequest";

/** 型号/规格/等级/牌号 通用行结构（4 个 InspectionModel/Spec/Grade/Brand 同构，code 为主键）。 */
type CatalogRow = InspectionModel | InspectionSpec | InspectionGrade | InspectionBrand;

/** 码表资源端点（与页路由一一对应；data-testid `${endpoint}-list` 依赖这些字面量）。 */
export type CatalogEndpoint = "/models" | "/specifications" | "/grades" | "/brands";

interface CatalogResource {
  list(params: {
    page?: number;
    pageSize?: number;
    inspectionObjectCode?: string;
  }): Observable<{ items?: CatalogRow[] }>;
  create(req: CreateCatalogEntryRequest): Promise<unknown>;
  update(code: string, req: UpdateCatalogEntryRequest): Promise<unknown>;
  remove(code: string): Promise<unknown>;
}

type CatalogKind = "models" | "specs" | "grades" | "brands";

/** inject() 只能在注入上下文里调——资源表按 kind 延迟绑定服务实例。 */
function makeCatalogResource(
  svc: InspectionCatalogService,
  kind: CatalogKind,
): CatalogResource {
  // orval 服务方法名按 kind 后缀规整（catalogListModels/Specs/Grades/Brands…），
  // 动态取名需宽化索引——cast 收敛在这一处，调用点保持强类型。
  const anySvc = svc as unknown as Record<
    string,
    (...args: unknown[]) => Observable<unknown>
  >;
  const list = (p: { page?: number; pageSize?: number; inspectionObjectCode?: string }) =>
    anySvc[`catalogList${cap(kind)}`](compactParams(p)) as Observable<{
      items?: CatalogRow[];
    }>;
  return {
    list,
    create: (r) =>
      firstValueFrom(anySvc[`catalogCreate${cap(kind)}`](r) as Observable<unknown>),
    update: (c, r) =>
      firstValueFrom(anySvc[`catalogUpdate${cap(kind)}`](c, r) as Observable<unknown>),
    remove: (c) =>
      firstValueFrom(anySvc[`catalogDelete${cap(kind)}`](c) as Observable<unknown>),
  };
}

const cap = (k: CatalogKind): string =>
  ({ models: "Models", specs: "Specs", grades: "Grades", brands: "Brands" })[k];

// 「未分类」兜底组 code（1.B⑫ batch 2，镜像 nextjs 28fc8bb 正典）
const UNLINKED_GROUP = "__unlinked";

const CATALOG_KIND: Record<CatalogEndpoint, CatalogKind> = {
  "/models": "models",
  "/specifications": "specs",
  "/grades": "grades",
  "/brands": "brands",
};

/** 弹窗标题基础词（entity）目录键（react ENTITY_KEY 同款；R-B i18n 波接线）。 */
const ENTITY_KEY: Record<CatalogEndpoint, `dict.entity.${string}`> = {
  "/models": "dict.entity.models",
  "/specifications": "dict.entity.specifications",
  "/grades": "dict.entity.grades",
  "/brands": "dict.entity.brands",
};

// @entry M04.F06.I01
// @entry M04.F07.I01
// @entry M04.F08.I01
// @entry M04.F09.I01
@Component({
  selector: "app-category-dict-list",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatButtonModule,
    MatDialogModule,
    CdkDropList,
    CdkDrag,
    CdkDragHandle,
    PageLoadingComponent,
  ],
  template: `
    <div class="page" [attr.data-fn]="dataFn()">
      @if ((loading() || !objectsReady()) && items().length === 0) {
        <app-page-loading />
      } @else {
        <div class="header">
          <div>
            <h1>{{ title() }}</h1>
            @if (hint(); as h) {
              <p class="desc">{{ h }}</p>
            }
          </div>
          <button
            mat-button
            (click)="openCreate()"
            [disabled]="!selectedCode() && objects().length === 0"
            [attr.data-fn]="createDataFn()"
          >
            {{ t("common.new") }}
          </button>
        </div>

        @if (error(); as err) {
          <div role="alert" class="error-bar">{{ err }}</div>
        }

        <div class="grid">
          <!-- 左侧：检测专项→检测项目 两级树（1.B⑫ batch 2 镜像正典） -->
          <aside class="tree">
            <div class="tree-head">{{ t("dict.objectsHeader") }}</div>
            <ul>
              @if (groups().length === 0) {
                <li class="tree-empty">{{ t("dict.noObjects") }}</li>
              }
              @for (g of groups(); track g.code) {
                <li>
                  <button
                    type="button"
                    (click)="toggleGroup(g.code)"
                    [attr.data-testid]="'tree-node-' + g.code"
                  >
                    <span class="arrow">{{ isGroupOpen(g.code) ? "▾" : "▸" }}</span>
                    <span class="truncate">{{ g.name }}</span>
                    <span
                      class="tree-count"
                      [attr.data-testid]="'tree-count-' + g.code"
                      >{{ g.total }}</span
                    >
                  </button>
                  @if (isGroupOpen(g.code)) {
                    <ul>
                      @for (o of g.objects; track o.code) {
                        <li>
                          <button
                            type="button"
                            (click)="selectObject(o.code)"
                            [class.is-active]="o.code === selectedCode()"
                            [attr.data-testid]="'tree-node-' + o.code"
                          >
                            <span class="truncate">{{ o.name }}</span>
                            <span
                              class="tree-count"
                              [attr.data-testid]="'tree-count-' + o.code"
                              >{{ counts()[o.code] ?? 0 }}</span
                            >
                          </button>
                        </li>
                      }
                    </ul>
                  }
                </li>
              }
            </ul>
          </aside>

          <!-- 右侧：可拖拽列表 -->
          <section class="list-card">
            <div class="list-head">
              <span>
                @if (selectedObject(); as so) {
                  <span class="arrow">▸</span> {{ so.name }}
                } @else {
                  {{ t("dict.selectObject") }}
                }
              </span>
              @if (items().length > 1) {
                <span class="muted-xs">{{ t("dict.dragToSort") }}</span>
              }
            </div>

            @if (loading() && items().length === 0) {
              <div class="empty">{{ t("common.loadingDots") }}</div>
            }
            @if (!loading() && items().length === 0) {
              <div class="empty">
                {{ selectedCode() ? t("dict.noData") : t("dict.selectObjectFirst") }}
              </div>
            }

            @if (items().length > 0) {
              <ul
                cdkDropList
                (cdkDropListDropped)="drop($event)"
                [attr.data-testid]="endpoint() + '-list'"
              >
                @for (item of items(); track item.code) {
                  <li cdkDrag [attr.data-testid]="'row-' + item.code">
                    <button
                      type="button"
                      class="drag-handle"
                      [attr.aria-label]="t('dict.dragHandle')"
                      [attr.data-testid]="'drag-handle-' + item.code"
                      cdkDragHandle
                    >
                      ⋮⋮
                    </button>
                    <span class="sort" [attr.data-testid]="'sort-' + item.code">{{
                      item.sortOrder
                    }}</span>
                    <span class="truncate name">{{ nameOf(item) }}</span>
                    <span class="truncate remark">{{ remarkOf(item) }}</span>
                    <span class="ops">
                      <button
                        mat-button
                        (click)="openEdit(item)"
                        [attr.data-fn]="editDataFn()"
                      >
                        {{ t("common.edit") }}
                      </button>
                      <button
                        mat-button
                        class="danger"
                        (click)="askDelete(item)"
                        [attr.data-fn]="deleteDataFn()"
                      >
                        {{ t("common.delete") }}
                      </button>
                    </span>
                  </li>
                }
              </ul>
            }
          </section>
        </div>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .page {
        padding: 1rem;
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }
      h1 {
        font-size: 1.5rem;
        margin: 0;
      }
      .desc {
        font-size: 0.75rem;
        color: #64748b;
        margin: 0.25rem 0 0;
      }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .error-bar {
        color: #dc2626;
        background: #fef2f2;
        padding: 0.5rem;
        border-radius: 0.25rem;
        font-size: 0.875rem;
      }
      .grid {
        display: grid;
        grid-template-columns: 240px 1fr;
        gap: 1rem;
        flex: 1;
        min-height: 0;
      }
      aside.tree,
      .list-card {
        background: #fff;
        border: 1px solid #e2e8f0;
        border-radius: 0.5rem;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        min-height: 0;
      }
      .tree-head,
      .list-head {
        padding: 0.5rem 0.75rem;
        font-size: 0.75rem;
        font-weight: 600;
        color: #64748b;
        background: #f8fafc;
        border-bottom: 1px solid #e2e8f0;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      aside ul,
      section ul {
        list-style: none;
        margin: 0;
        padding: 0;
        overflow-y: auto;
        flex: 1;
        min-height: 0;
      }
      aside button {
        width: 100%;
        text-align: left;
        padding: 0.5rem 0.75rem;
        font-size: 0.875rem;
        display: flex;
        align-items: center;
        gap: 0.25rem;
        background: none;
        border: none;
        border-left: 2px solid transparent;
        cursor: pointer;
      }
      aside button.is-active {
        background: #eff6ff;
        color: #1d4ed8;
        font-weight: 500;
        border-left-color: #2563eb;
      }
      .arrow {
        color: #9ca3af;
      }
      .tree-empty {
        padding: 1rem 0.75rem;
        font-size: 0.875rem;
        color: #9ca3af;
        text-align: center;
      }
      /* 两级树叶缩进 + 节点计数徽标（正典 pl-6 / text-xs tabular-nums 同语义） */
      aside ul ul button {
        padding-left: 1.5rem;
      }
      .tree-count {
        margin-left: auto;
        font-size: 0.75rem;
        color: #9ca3af;
        font-variant-numeric: tabular-nums;
      }
      section li {
        display: flex;
        align-items: center;
        border-top: 1px solid #e2e8f0;
        padding: 0.5rem 0.75rem;
        font-size: 0.875rem;
        background: #fff;
      }
      section li:first-child {
        border-top: none;
      }
      .drag-handle {
        background: none;
        border: none;
        color: #9ca3af;
        cursor: grab;
        margin-right: 0.5rem;
        user-select: none;
        touch-action: none;
      }
      .sort {
        width: 3rem;
        text-align: center;
        font-size: 0.75rem;
        color: #64748b;
      }
      .name {
        flex: 1;
      }
      .remark {
        flex: 1;
        color: #64748b;
        font-size: 0.75rem;
      }
      .ops {
        white-space: nowrap;
      }
      button.danger {
        color: #dc2626;
      }
      .empty {
        padding: 2rem 1rem;
        text-align: center;
        font-size: 0.875rem;
        color: #9ca3af;
      }
      .muted-xs {
        font-size: 0.75rem;
        color: #94a3b8;
        font-weight: 400;
      }
      .truncate {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    `,
  ],
})
export class CategoryDictListComponent implements OnInit {
  /** 码表资源端点：/models /specifications /grades /brands */
  readonly endpoint = input.required<CatalogEndpoint>();
  readonly title = input.required<string>();
  readonly hint = input<string | undefined>(undefined);
  /** 功能 ID（data-fn 入口标记），格式 Mxx.Fyy.Izz */
  readonly dataFn = input<string | undefined>(undefined);
  readonly createDataFn = input<string | undefined>(undefined);
  readonly editDataFn = input<string | undefined>(undefined);
  readonly deleteDataFn = input<string | undefined>(undefined);

  readonly t = t;

  /** refdata-i18n ①数据孪生消费点：模板内调用（渲染期读 locale signal 被追踪）。 */
  readonly nameOf = (item: CatalogRow): string =>
    pickI18n(item.name, item.nameI18n, getLocale());
  readonly remarkOf = (item: CatalogRow): string =>
    pickI18n(item.remark ?? "", item.remarkI18n, getLocale());

  private readonly catalogSvc = inject(InspectionCatalogService);
  private readonly dictionary = inject(InspectionDictionaryService);
  private readonly dialog = inject(MatDialog);

  readonly objects = signal<InspectionObject[]>([]);
  // 1.B⑫ batch 2 左树两级化（2026-12-09 人裁，镜像 nextjs 28fc8bb / react c6bc081 /
  // vue 6fc3fa0 同款回放）：父节点=检测专项，叶子=检测项目（父子归属真源=
  // specialty-object 关联表；无关联项目落「未分类」兜底组）
  readonly specialties = signal<InspectionSpecialty[]>([]);
  readonly links = signal<SpecialtyObjectLink[]>([]);
  // 展开集合（null=尚未初始化，首渲全展开）
  readonly expanded = signal<Set<string> | null>(null);
  // 节点计数（key=项目 code）：叶=该项目当前码表条目数，父=子叶之和。
  // 计数来自全量拉一次 catalog 列表（fetchCounts 禁带 pageSize）
  readonly counts = signal<Record<string, number>>({});
  // B6 加载态：检测项目树未就绪也视为整页加载中（树与列表都到齐才出界面）
  readonly objectsReady = signal(false);
  readonly selectedCode = signal<string | null>(null);
  readonly selectedObject = computed(
    () => this.objects().find((o) => o.code === this.selectedCode()) ?? null,
  );

  // 树分组：父=专项（sortOrder 升序），叶=关联到该专项的项目（对象自身
  // inspectionSpecialtyCode 兜底并入；跨专项多关联项目在每个父下都出现）。
  // 无任何归属的项目落「未分类」兜底组（排末尾），节点不丢。
  readonly groups = computed(() => {
    const bySp = new Map<string, InspectionObject[]>();
    const grouped = new Set<string>();
    for (const sp of this.specialties()) bySp.set(sp.code, []);
    for (const o of this.objects()) {
      const spCodes = new Set(
        this.links()
          .filter((l) => l.inspectionObjectCode === o.code)
          .map((l) => l.inspectionSpecialtyCode),
      );
      if (!o.code || !spCodes.size) {
        // 关联表未覆盖时回退对象自带的专项字段
        const own = (o as InspectionObject & { inspectionSpecialtyCode?: string })
          .inspectionSpecialtyCode;
        if (own && bySp.has(own)) spCodes.add(own);
      }
      for (const sc of spCodes) {
        bySp.get(sc)?.push(o);
        grouped.add(o.code);
      }
    }
    const out: Array<{
      code: string;
      name: string;
      objects: InspectionObject[];
      total: number;
    }> = this.specialties().map((sp) => {
      const members = bySp.get(sp.code) ?? [];
      return {
        code: sp.code,
        name: sp.name,
        objects: members,
        total: members.reduce((s, o) => s + (this.counts()[o.code] ?? 0), 0),
      };
    });
    const unlinked = this.objects().filter((o) => !grouped.has(o.code));
    if (unlinked.length > 0) {
      out.push({
        code: UNLINKED_GROUP,
        name: t("dict.unlinked"),
        objects: unlinked,
        total: unlinked.reduce((s, o) => s + (this.counts()[o.code] ?? 0), 0),
      });
    }
    return out;
  });

  isGroupOpen(code: string): boolean {
    const e = this.expanded();
    return e === null || e.has(code);
  }

  toggleGroup(code: string): void {
    this.expanded.update((prev) => {
      const next = new Set(prev ?? this.groups().map((g) => g.code));
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  }

  constructor() {
    // 展开集合初始化：首拿到分组即全展开（节点可见性与旧平铺行为等价）
    effect(() => {
      if (this.expanded() === null && this.groups().length > 0) {
        this.expanded.set(new Set(this.groups().map((g) => g.code)));
      }
    });
  }
  readonly items = signal<CatalogRow[]>([]);
  // B6 加载态：首屏即视为加载中（首帧不渲染空表壳）
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  // 过期响应守卫计数器（react bc68603 fetchSeq 同款）：load() 每次发起自增，
  // 响应只有 seq 等于当前值才允许写状态——树默认选中（loadObjects 触发）与
  // 用户点击选中两次 list 请求并发，真链路下响应乱序，先发的旧选中响应后到
  // 会把新选中行冲回旧值（rules 直连镜像批 L4 在册红实证：点「钢筋」后 P2 行
  // 先渲染、被迟到的水泥空响应覆盖，牌号锚永久消失）。seq 落后的响应（含
  // finally 的 loading 落定）一律丢弃，只有最新请求有权写状态。
  private fetchSeq = 0;

  ngOnInit(): void {
    void this.loadObjects();
    void this.fetchCounts();
  }

  private resource(): CatalogResource {
    return makeCatalogResource(this.catalogSvc, CATALOG_KIND[this.endpoint()]);
  }

  /** 单源软降级读取（同步抛错也收进 Promise——真链路单测 useValue mock 只挂
   *  部分方法，缺源落空数组不拦树主链路）。 */
  private async listSafe<T>(
    fetch: () => Observable<{ items?: T[] }>,
  ): Promise<{ items?: T[] }> {
    try {
      return await firstValueFrom(fetch());
    } catch {
      return { items: [] };
    }
  }

  private async loadObjects(): Promise<void> {
    // 树三源并行：项目 / 专项 / 专项↔项目关联（正典 28fc8bb 同款；
    // 单源失败软降级为空——计数/分组是辅助信息非门控数据）
    const [objRes, spRes, linkRes] = await Promise.all([
      this.listSafe<InspectionObject>(() =>
        this.dictionary.inspectionDictionaryListObjects(
          compactParams({ page: 1, pageSize: 200 }),
        ),
      ),
      this.listSafe<InspectionSpecialty>(() =>
        this.dictionary.inspectionDictionaryListSpecialties(
          compactParams({ page: 1, pageSize: 200 }),
        ),
      ),
      this.listSafe<SpecialtyObjectLink>(() =>
        this.dictionary.inspectionDictionaryListSpecialtyObjectLinks(),
      ),
    ]);
    const items = [...(objRes.items ?? [])];
    // 检测项目按 sortOrder 升序展示
    items.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    this.objects.set(items);
    const sps = [...(spRes.items ?? [])];
    sps.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    this.specialties.set(sps);
    this.links.set([...(linkRes.items ?? [])]);
    // 默认选中第一个
    this.selectedCode.update((prev) => prev ?? items[0]?.code ?? null);
    this.objectsReady.set(true);
    // react useEffect 链第二跳：selectedCode 就绪后触发列表加载（无选中则
    // load() 的空分支自己落定 loading，避免整页加载态卡死）
    await this.load();
  }

  // 节点计数：全量拉当前码表一次，按 inspectionObjectCode 归堆。
  // 2026-12-02 用户报「数字统计不准确」修正（正典 28fc8bb）：禁带 pageSize——
  // rules catalog 列表是 LIMIT/OFFSET 真切片（pageSize 缺省=total 才回全量），
  // 硬传 200 会把首屏 200 行之外的条目全部漏计。失败走软降级（无计数徽标），
  // 不拦列表主链路——计数是辅助信息非门控数据。
  async fetchCounts(): Promise<void> {
    try {
      const res = await firstValueFrom(this.resource().list({ page: 1 }));
      const next: Record<string, number> = {};
      for (const it of res.items ?? []) {
        const oc = (it as CatalogRow & { inspectionObjectCode?: string })
          .inspectionObjectCode;
        if (oc) next[oc] = (next[oc] ?? 0) + 1;
      }
      this.counts.set(next);
    } catch {
      // 软降级：计数缺失不清空旧值（保存/删除后的 refetch 失败不应闪掉计数）
    }
  }

  selectObject(code: string): void {
    if (code === this.selectedCode()) return;
    this.selectedCode.set(code);
    void this.load();
  }

  async load(): Promise<void> {
    const code = this.selectedCode();
    if (!code) {
      this.items.set([]);
      // B6 加载态：无选中对象分支也必须落定，避免整页加载态卡死
      this.loading.set(false);
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    const seq = ++this.fetchSeq;
    try {
      const res = await firstValueFrom(
        this.resource().list({
          page: 1,
          pageSize: 200,
          inspectionObjectCode: code,
        }),
      );
      if (seq !== this.fetchSeq) return;
      const items = [...(res.items ?? [])];
      items.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
      this.items.set(items);
    } catch (e) {
      if (seq !== this.fetchSeq) return;
      this.error.set((e as Error).message || t("common.loadFailed"));
    } finally {
      if (seq === this.fetchSeq) this.loading.set(false);
    }
  }

  // @entry M04.F06.I02
  // @entry M04.F07.I02
  // @entry M04.F08.I02
  // @entry M04.F09.I02
  openCreate(): void {
    void this.openForm(null);
  }

  openEdit(item: CatalogRow): void {
    void this.openForm(item);
  }

  private async openForm(editing: CatalogRow | null): Promise<void> {
    const ref = this.dialog.open(CategoryDictFormDialogComponent, {
      // 1.B⑫ batch 2 镜像正典 w-[768px]（2026-12-02 用户指令形状，溯源备注长码表弹窗）
      width: "768px",
      data: {
        editing,
        objects: this.objects(),
        // 弹窗标题基础词=entity 目录键译文（react t(ENTITY_KEY[endpoint]) 同款；
        // R-B i18n 波替换旧 title().replace(/(管理|维护)/,"") 派生——en 标题
        // "Model Maintenance" 派生不出 "Model"，目录键才是唯一可靠来源）
        baseTitle: t(ENTITY_KEY[this.endpoint()]),
        resource: this.resource(),
      },
    });
    const saved = (await firstValueFrom(ref.afterClosed())) as boolean | undefined;
    if (saved) {
      await this.load();
      // 保存改变码表条目数 → 树计数徽标随批刷新（正典同款）
      await this.fetchCounts();
    }
  }

  // @entry M04.F06.I04
  // @entry M04.F07.I04
  // @entry M04.F08.I04
  // @entry M04.F09.I03
  // @entry M04.F09.I04
  askDelete(item: CatalogRow): void {
    const ref = this.dialog.open(CategoryDictConfirmDialogComponent, {
      width: "26rem",
      data: { name: item.name },
    });
    void firstValueFrom(ref.afterClosed()).then(async (ok) => {
      if (!ok) return;
      try {
        await this.resource().remove(item.code);
        await this.load();
        // 删除改变码表条目数 → 树计数徽标随批刷新（正典同款）
        await this.fetchCounts();
      } catch (e) {
        this.error.set((e as { message?: string }).message || t("common.deleteFailed"));
      }
    });
  }

  /** 拖拽结束：交换前端顺序 + 并行 PUT 所有受影响项的 sortOrder（code 寻址）。 */
  async drop(event: CdkDragDrop<CatalogRow[]>): Promise<void> {
    const { previousIndex, currentIndex } = event;
    if (previousIndex === currentIndex) return;
    const next = [...this.items()];
    moveItemInArray(next, previousIndex, currentIndex);
    this.items.set(next); // 立即反馈
    try {
      await Promise.all(
        next.map((item, idx) =>
          this.resource().update(item.code, { sortOrder: (idx + 1) * 10 }),
        ),
      );
    } catch (e) {
      this.error.set((e as { message?: string }).message || t("dict.sortSaveFailed"));
      // 失败时回滚到服务端顺序
      await this.load();
    }
  }
}

/** 表单弹窗（新建/编辑共用；react ConfirmModal 表单语义等价；资源由宿主注入）。 */
@Component({
  selector: "app-category-dict-form-dialog",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>
      {{
        data.editing
          ? t("dict.dialog.edit", { entity: data.baseTitle })
          : t("dict.dialog.create", { entity: data.baseTitle })
      }}
    </h2>
    <mat-dialog-content>
      @if (saveError(); as err) {
        <div role="alert" class="save-error">{{ err }}</div>
      }
      <div class="fields">
        <mat-form-field>
          <mat-label>{{ t("dict.objectField") }}</mat-label>
          <mat-select [(ngModel)]="body.inspectionObjectCode" [disabled]="!!data.editing">
            @for (o of data.objects; track o.code) {
              <mat-option [value]="o.code">{{ o.name }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field>
          <mat-label>{{ t("dict.code") }}</mat-label>
          <input
            matInput
            name="code"
            [(ngModel)]="body.code"
            [disabled]="!!data.editing"
          />
        </mat-form-field>
        <mat-form-field>
          <mat-label>{{ t("dict.name") }}</mat-label>
          <input matInput name="name" [(ngModel)]="body.name" />
        </mat-form-field>
        <!-- 1.B⑫ batch 2 镜像正典：备注 input→textarea rows=4 resize-y（写 md 说明留行） -->
        <mat-form-field>
          <mat-label>{{ t("dict.remark") }}</mat-label>
          <textarea
            matInput
            name="remark"
            rows="4"
            class="resize-y"
            [(ngModel)]="body.remark"
          ></textarea>
        </mat-form-field>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="ref.close(false)">{{ t("common.cancel") }}</button>
      <button mat-button (click)="submit()">
        {{ data.editing ? t("common.save") : t("common.create") }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .save-error {
        color: #dc2626;
        background: #fef2f2;
        padding: 0.5rem;
        border-radius: 0.25rem;
        margin-bottom: 0.75rem;
        font-size: 0.875rem;
      }
      .fields {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }
      mat-form-field {
        width: 100%;
      }
    `,
  ],
})
export class CategoryDictFormDialogComponent {
  readonly data: {
    editing: CatalogRow | null;
    objects: InspectionObject[];
    baseTitle: string;
    resource: CatalogResource;
  } = inject(MAT_DIALOG_DATA);
  readonly ref =
    inject<MatDialogRef<CategoryDictFormDialogComponent, boolean>>(MatDialogRef);

  readonly t = t;

  readonly saveError = signal<string | null>(null);

  body = {
    inspectionObjectCode:
      this.data.editing?.inspectionObjectCode ?? this.data.objects[0]?.code ?? "",
    code: this.data.editing?.code ?? "",
    name: this.data.editing?.name ?? "",
    remark: this.data.editing?.remark ?? "",
  };

  /** code 留空走后端 coerce 生成（nextjs 同款；契约 code 必填由 coerce 兜住，
   *  弹窗不设前置守卫——三端 spec 不填代码字段）。 */
  async submit(): Promise<void> {
    if (!this.body.inspectionObjectCode || !this.body.name.trim()) return;
    this.saveError.set(null);
    try {
      if (this.data.editing) {
        await this.data.resource.update(this.data.editing.code, {
          name: this.body.name.trim(),
          remark: this.body.remark,
        });
      } else {
        await this.data.resource.create({
          code: this.body.code.trim(),
          inspectionObjectCode: this.body.inspectionObjectCode,
          name: this.body.name.trim(),
          remark: this.body.remark,
        });
      }
      this.ref.close(true);
    } catch (e) {
      this.saveError.set((e as { message?: string }).message || t("common.saveFailed"));
    }
  }
}

/** 删除确认弹窗（react ConfirmModal 等价：标题「删除确认」）。 */
@Component({
  selector: "app-category-dict-confirm-dialog",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ t("dict.deleteTitle") }}</h2>
    <mat-dialog-content>
      <p>{{ t("dict.deleteMessage", { name: data.name }) }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="ref.close(false)">{{ t("common.cancel") }}</button>
      <button mat-button class="danger" (click)="ref.close(true)">
        {{ t("common.confirm") }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      button.danger {
        color: #dc2626;
      }
    `,
  ],
})
export class CategoryDictConfirmDialogComponent {
  readonly data: { name: string } = inject(MAT_DIALOG_DATA);
  readonly ref =
    inject<MatDialogRef<CategoryDictConfirmDialogComponent, boolean>>(MatDialogRef);

  readonly t = t;
}
