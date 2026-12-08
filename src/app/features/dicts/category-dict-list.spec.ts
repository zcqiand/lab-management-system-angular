// M04.F06-F09 型号/规格/等级/牌号维护 4 页 DOM 测试（REQ-2026-031 L-T2，移植自
// lab-management-system-react/tests/features/dicts/categoryDictPages.dom.test.tsx，
// 真链路语义 1:1；本组用例只开弹窗不落写，拖拽排序不在 jsdom 冒烟范围）。
import { TestBed } from "@angular/core/testing";
import { By } from "@angular/platform-browser";
import { fireEvent, screen, waitFor } from "@testing-library/dom";
import { of } from "rxjs";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { fnTest } from "../../../../tests/fn";
import { installRealChain, SEED } from "../../../../tests/helpers/real-chain";
import { realChainHttpProviders } from "../../../../tests/helpers/ng-test";
import { InspectionCatalogService } from "../../../api/endpoints/inspection-catalog/inspection-catalog.service";
import { InspectionDictionaryService } from "../../../api/endpoints/inspection-dictionary/inspection-dictionary.service";
import { BrandsPageComponent } from "../../pages/brands-page";
import { GradesPageComponent } from "../../pages/grades-page";
import { ModelsPageComponent } from "../../pages/models-page";
import { SpecificationsPageComponent } from "../../pages/specifications-page";
import { CategoryDictListComponent } from "./category-dict-list";

// react 同款放宽：检测项目树（111 行）+ 牌号列表两轮真库请求，--all 重负载下
// 全局 30s 不够（fnTest 无 options 通道，文件级 setConfig 等价 react 单测 timeout）。
vi.setConfig({ testTimeout: 90_000 });

const P2 = SEED.inspectionObjects.find((o) => o.code === "OBJ-SP01-P2")!;
/** OBJ-SP01-P2 的种子牌号名（字典序首个，固定 id 锚） */
const P2_BRAND_NAME = SEED.inspectionBrands
  .filter((b) => b.inspection_object_code === P2.code)
  .map((b) => b.name)
  .sort()[0]!;

function renderDict(endpoint: string, title: string, extra: Record<string, string> = {}) {
  TestBed.configureTestingModule({ providers: [realChainHttpProviders()] });
  const fixture = TestBed.createComponent(CategoryDictListComponent);
  fixture.componentRef.setInput("endpoint", endpoint);
  fixture.componentRef.setInput("title", title);
  for (const [k, v] of Object.entries(extra)) {
    fixture.componentRef.setInput(k, v);
  }
  fixture.detectChanges();
  return fixture;
}

beforeEach(() => {
  installRealChain();
});

describe("M04.F06-F09 码表维护 4 页", () => {
  /** 等左侧检测项目树真实加载（真库 inspection_objects 渲染出可选节点）。
   *  B6 加载态：整页 PageLoading 门控后，树随首屏数据一起出现 → 放宽 waitFor。 */
  async function waitForTree(fixture: ReturnType<typeof TestBed.createComponent>) {
    await waitFor(
      () => {
        fixture.detectChanges();
        const nodes = document.querySelectorAll("aside ul li button");
        expect(nodes.length).toBeGreaterThan(0);
      },
      { timeout: 30_000 },
    );
  }

  /** 点左侧树「钢筋（含焊接与机械连接）」节点，等右侧列表行渲染。
   *  点击验效进轮询（react selectRebarAndAwaitRows 同款吸收重门控瞬窗空打）：
   *  每轮看「钢筋」是否已带 active 态（is-active 类），没带就（重）点，
   *  点生效才放行走行断言。 */
  async function selectRebarAndAwaitRows(
    fixture: ReturnType<typeof TestBed.createComponent>,
  ) {
    await waitFor(
      () => {
        fixture.detectChanges();
        const btn = [...document.querySelectorAll("aside ul li button")].find((b) =>
          b.textContent?.includes("钢筋"),
        );
        expect(btn).toBeTruthy();
        if (!btn?.classList.contains("is-active")) {
          fireEvent.click(btn as HTMLElement);
        }
        fixture.detectChanges();
        const active = [...document.querySelectorAll("aside ul li button")].some(
          (b) => b.classList.contains("is-active") && b.textContent?.includes("钢筋"),
        );
        expect(active).toBe(true);
      },
      { timeout: 60_000 },
    );
    await waitFor(
      () => {
        fixture.detectChanges();
        expect(screen.getAllByRole("button", { name: "删除" }).length).toBeGreaterThan(0);
      },
      { timeout: 45_000 },
    );
  }

  /** 行内「删除」按钮点击验效：按钮获取、点击、弹窗 h2 验效进同一轮询，
   *  弹窗出现才算点击生效；弹窗已开则不重复点（react 同款）。 */
  async function clickDeleteAndAwaitDialog(
    fixture: ReturnType<typeof TestBed.createComponent>,
  ) {
    await waitFor(
      () => {
        fixture.detectChanges();
        const delBtn = screen.queryAllByRole("button", { name: "删除" })[0];
        if (document.querySelector("h2")?.textContent !== "删除确认") {
          expect(delBtn).toBeTruthy();
          fireEvent.click(delBtn as HTMLElement);
        }
        fixture.detectChanges();
        expect(document.querySelector("h2")?.textContent).toBe("删除确认");
      },
      { timeout: 45_000 },
    );
  }

  fnTest(
    ["M04.F06.I01"],
    "型号维护：渲染标题 + 检测项目树 + 默认选中项目下列表（真库穿透）",
    async () => {
      const fixture = renderDict("/models", "型号维护", { dataFn: "M04.F06.I01" });
      await waitFor(() => {
        fixture.detectChanges();
        expect(screen.getByText("型号维护")).toBeTruthy();
      });
      await waitForTree(fixture);
      // 种子锚：默认选中首个检测项目，其下种子型号行渲染
      await waitFor(() => {
        fixture.detectChanges();
        expect(
          document.querySelectorAll('[data-testid="/models-list"] li').length,
        ).toBeGreaterThan(0);
      });
    },
  );

  fnTest(["M04.F07.I01"], "规格维护：渲染标题不炸", async () => {
    const fixture = renderDict("/specifications", "规格维护", {
      dataFn: "M04.F07.I01",
    });
    await waitFor(() => {
      fixture.detectChanges();
      expect(screen.getByText("规格维护")).toBeTruthy();
    });
    await waitForTree(fixture);
  });

  fnTest(["M04.F08.I01"], "等级维护：渲染标题不炸", async () => {
    const fixture = renderDict("/grades", "等级维护", { dataFn: "M04.F08.I01" });
    await waitFor(() => {
      fixture.detectChanges();
      expect(screen.getByText("等级维护")).toBeTruthy();
    });
    await waitForTree(fixture);
  });

  fnTest(
    ["M04.F09.I01"],
    "牌号维护：牌号种子行渲染（真库 OBJ-SP01-P2 种子穿透）",
    async () => {
      const fixture = renderDict("/brands", "牌号维护", { dataFn: "M04.F09.I01" });
      await waitFor(() => {
        fixture.detectChanges();
        expect(screen.getByText("牌号维护")).toBeTruthy();
      });
      // 种子锚：选中「钢筋」后其下种子牌号行渲染（牌号全部挂在 P2，水泥下为空）
      await selectRebarAndAwaitRows(fixture);
      await waitFor(() => {
        fixture.detectChanges();
        expect(screen.getAllByText(P2_BRAND_NAME).length).toBeGreaterThan(0);
      });
    },
  );

  fnTest(
    ["M04.F06.I02"],
    "型号维护：新建按钮开弹窗（检测项目/名称/备注表单）",
    async () => {
      const fixture = renderDict("/models", "型号维护", {
        createDataFn: "M04.F06.I02",
      });
      await waitForTree(fixture);
      fireEvent.click(screen.getByRole("button", { name: "新建" }));
      fixture.detectChanges();
      await waitFor(() => {
        expect(screen.getByRole("heading", { name: "新建型号" })).toBeTruthy();
      });
      // Material MDC 表单字段的 label 文本落在内层 <mat-label>（不是 <label> 本身）
      expect(screen.getByText("检测项目", { selector: "mat-label" })).toBeTruthy();
    },
  );

  fnTest(["M04.F06.I04"], "型号维护：行内删除按钮开确认弹窗", async () => {
    const fixture = renderDict("/models", "型号维护", {
      deleteDataFn: "M04.F06.I04",
    });
    await selectRebarAndAwaitRows(fixture);
    await clickDeleteAndAwaitDialog(fixture);
  });

  fnTest(["M04.F07.I02"], "规格维护：新建按钮开弹窗", async () => {
    const fixture = renderDict("/specifications", "规格维护", {
      createDataFn: "M04.F07.I02",
    });
    await waitForTree(fixture);
    fireEvent.click(screen.getByRole("button", { name: "新建" }));
    fixture.detectChanges();
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "新建规格" })).toBeTruthy();
    });
  });

  fnTest(["M04.F07.I04"], "规格维护：行内删除按钮开确认弹窗", async () => {
    const fixture = renderDict("/specifications", "规格维护", {
      deleteDataFn: "M04.F07.I04",
    });
    await selectRebarAndAwaitRows(fixture);
    await clickDeleteAndAwaitDialog(fixture);
  });

  fnTest(["M04.F08.I02"], "等级维护：新建按钮开弹窗", async () => {
    const fixture = renderDict("/grades", "等级维护", {
      createDataFn: "M04.F08.I02",
    });
    await waitForTree(fixture);
    fireEvent.click(screen.getByRole("button", { name: "新建" }));
    fixture.detectChanges();
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "新建等级" })).toBeTruthy();
    });
  });

  fnTest(["M04.F08.I04"], "等级维护：行内删除按钮开确认弹窗", async () => {
    const fixture = renderDict("/grades", "等级维护", {
      deleteDataFn: "M04.F08.I04",
    });
    await selectRebarAndAwaitRows(fixture);
    await clickDeleteAndAwaitDialog(fixture);
  });

  fnTest(["M04.F09.I02"], "牌号维护：新建按钮开弹窗", async () => {
    const fixture = renderDict("/brands", "牌号维护", {
      createDataFn: "M04.F09.I02",
    });
    await waitForTree(fixture);
    fireEvent.click(screen.getByRole("button", { name: "新建" }));
    fixture.detectChanges();
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "新建牌号" })).toBeTruthy();
    });
  });

  fnTest(["M04.F09.I03"], "牌号维护：行内删除按钮开确认弹窗", async () => {
    const fixture = renderDict("/brands", "牌号维护", {
      deleteDataFn: "M04.F09.I03",
    });
    await selectRebarAndAwaitRows(fixture);
    await clickDeleteAndAwaitDialog(fixture);
  });

  // ④批 B3（树行文分歧处置）：react 正典四页 wrapper 同形
  // createDataFn=I02 / editDataFn=I03 / deleteDataFn=I04——angular 四 wrapper
  // editDataFn 错挂 I02（新建/编辑合一），归位为 I03（更新语义正主）。
  // 直测 wrapper→子组件 input 接线（renderDict 不经 wrapper，覆盖不到此漂移面）。
  // 注：牌号删除测试上方仍 trace M04.F09.I03（镜像 react 测试现状——react 测试
  // brands 删除@I03 是改号前遗留，react wrapper 自身 delete=I04；code/tree/test
  // 三面不一致在册不翻案，照抄正典）。
  function dictChild(
    fixture: ReturnType<typeof TestBed.createComponent>,
  ): CategoryDictListComponent {
    const child = fixture.debugElement.query(By.directive(CategoryDictListComponent));
    expect(child).toBeTruthy();
    return child.componentInstance as CategoryDictListComponent;
  }

  fnTest(
    ["M04.F06.I03", "M04.F07.I03", "M04.F08.I03", "M04.F09.I03"],
    "码表四页 wrapper editDataFn=I03（更新语义正主）",
    async () => {
      const cases = [
        { type: ModelsPageComponent, edit: "M04.F06.I03" },
        { type: SpecificationsPageComponent, edit: "M04.F07.I03" },
        { type: GradesPageComponent, edit: "M04.F08.I03" },
        { type: BrandsPageComponent, edit: "M04.F09.I03" },
      ] as const;
      // 本用例只验 wrapper→子组件 input 接线，不发真 HTTP：fake 两个数据服务
      // 用 of({items: []}) 立即发射落定——真链路 providers 下组件 init 在途
      // firstValueFrom 流会被 TestBed 复位掐成空序列，loadObjects（try/finally
      // 无 catch）放 EmptyError 以 unhandled rejection 逃逸、把 L4 整门拖红
      //（2026-12-07 B3 批两轮实锤，错误被归到后续 receipts-list.spec.ts 名下）。
      TestBed.configureTestingModule({
        providers: [
          {
            provide: InspectionDictionaryService,
            useValue: { inspectionDictionaryListObjects: () => of({ items: [] }) },
          },
          {
            provide: InspectionCatalogService,
            useValue: {
              catalogListModels: () => of({ items: [] }),
              catalogListSpecs: () => of({ items: [] }),
              catalogListGrades: () => of({ items: [] }),
              catalogListBrands: () => of({ items: [] }),
            },
          },
        ],
      });
      for (const { type, edit } of cases) {
        const fixture = TestBed.createComponent(type);
        fixture.detectChanges();
        expect(dictChild(fixture).editDataFn()).toBe(edit);
        fixture.destroy();
      }
    },
  );
});

// 1.B⑫ batch 1（镜像 lab-nextjs 5824aff 正典，react a0f5d52 / vue 9d9cca8 同款回放）：
// 码表四页不渲染开发期 hint 文案（「InspectionXxx 实体码表…」开发期导览退役，
// 生产界面不挂开发期文案；CategoryDictList 组件 hint? 输入保留=组件能力不删，
// 正典同款）。工程钉不挂 fn ID 同正典纪律。
describe("码表页不渲染开发期 hint 文案", () => {
  const cases = [
    { type: BrandsPageComponent, title: "牌号维护" },
    { type: GradesPageComponent, title: "等级维护" },
    { type: ModelsPageComponent, title: "型号维护" },
    { type: SpecificationsPageComponent, title: "规格维护" },
  ] as const;

  for (const { type, title } of cases) {
    it(`${title}：不渲染「实体码表」开发期导览`, async () => {
      TestBed.configureTestingModule({ providers: [realChainHttpProviders()] });
      const fixture = TestBed.createComponent(type);
      fixture.detectChanges();
      // 等真链路首屏渲染出页面标题（组件已挂载并完成首轮 load）
      await waitFor(
        () => {
          fixture.detectChanges();
          expect(document.body.textContent).toContain(title);
        },
        { timeout: 30_000 },
      );
      expect(document.body.textContent).not.toContain("实体码表");
    });
  }
});

// 1.B⑫ batch 2 左树两级化（镜像 lab-nextjs 28fc8bb 正典，react c6bc081 /
// vue 6fc3fa0 同款回放；真链路真库语义，断言锚=种子行固定 id）：
//   - 两级树：父=检测专项、叶=检测项目、节点计数徽标（叶=该页码表条目数
//     【种子可锚】、父=子叶之和）；折叠/展开（徽标恒在）；
//   - 表单形状钉：弹窗 768px + 备注 textarea rows=4（2026-12-02 用户指令形状）。
// 386 行不切片钉（react/vue mock 形状）不镜像：本仓真链路无 mock 层，
// 种子行数远小于切片阈值，钉不成立（GAP 记 CHANGELOG）。
describe("M04 码表左树两级化（1.B⑫ batch 2）", () => {
  const P2 = SEED.inspectionObjects.find((o) => o.code === "OBJ-SP01-P2")!;
  /** 种子层面 P2 的牌号条目数（叶计数锚） */
  const P2_BRAND_COUNT = SEED.inspectionBrands.filter(
    (b) => b.inspection_object_code === P2.code,
  ).length;
  /** 种子项目 code 集（叶 testid 判别：tree-node-<seedCode> 是叶，其余=父/未分类） */
  const SEED_OBJECT_CODES = new Set(SEED.inspectionObjects.map((o) => o.code));

  function treeButtons(): HTMLElement[] {
    return Array.from(
      document.querySelectorAll<HTMLElement>("aside [data-testid^='tree-node-']"),
    );
  }

  /** 等左侧两级树真实加载（真库渲染出可选节点；同上组 waitForTree 语义） */
  async function waitForTree(fixture: ReturnType<typeof TestBed.createComponent>) {
    await waitFor(
      () => {
        fixture.detectChanges();
        const nodes = document.querySelectorAll("aside ul li button");
        expect(nodes.length).toBeGreaterThan(0);
      },
      { timeout: 30_000 },
    );
  }

  function leafButtons(): HTMLElement[] {
    return treeButtons().filter((b) => {
      const code = b.getAttribute("data-testid")?.replace("tree-node-", "") ?? "";
      return SEED_OBJECT_CODES.has(code);
    });
  }

  function parentButtons(): HTMLElement[] {
    return treeButtons().filter((b) => {
      const code = b.getAttribute("data-testid")?.replace("tree-node-", "") ?? "";
      return !SEED_OBJECT_CODES.has(code);
    });
  }

  fnTest(
    ["M04.F09.I01"],
    "两级树：父=专项叶=项目，叶计数=种子牌号条目数（真库穿透）",
    async () => {
      const fixture = renderDict("/brands", "牌号维护", { dataFn: "M04.F09.I01" });
      await waitForTree(fixture);
      // 叶=检测项目（种子锚），叶计数徽标=种子牌号条目数
      await waitFor(
        () => {
          fixture.detectChanges();
          const badge = document.querySelector('[data-testid="tree-count-OBJ-SP01-P2"]');
          expect(badge?.textContent?.trim()).toBe(String(P2_BRAND_COUNT));
        },
        { timeout: 30_000 },
      );
      // 父节点存在且带箭头（两级形；父计数=子叶之和徽标恒渲）
      expect(parentButtons().length).toBeGreaterThan(0);
      expect(treeButtons()[0]?.textContent).toMatch(/[▾▸]/);
    },
  );

  fnTest(["M04.F09.I01"], "叶子点击切换列表：P2 牌号行渲染 ⊆ 种子 P2 牌号", async () => {
    const fixture = renderDict("/brands", "牌号维护", { dataFn: "M04.F09.I01" });
    await waitForTree(fixture);
    await waitFor(
      () => {
        fixture.detectChanges();
        const leaf = document.querySelector<HTMLElement>(
          '[data-testid="tree-node-OBJ-SP01-P2"]',
        );
        expect(leaf).toBeTruthy();
        if (!leaf?.classList.contains("is-active")) {
          fireEvent.click(leaf as HTMLElement);
        }
        fixture.detectChanges();
        expect(leaf?.classList.contains("is-active") ?? false).toBe(true);
      },
      { timeout: 45_000 },
    );
    const seedCodes = new Set(
      SEED.inspectionBrands
        .filter((b) => b.inspection_object_code === P2.code)
        .map((b) => b.code),
    );
    await waitFor(
      () => {
        fixture.detectChanges();
        const rows = Array.from(
          document.querySelectorAll<HTMLElement>('[data-testid^="row-"]'),
        ).map((r) => r.getAttribute("data-testid")?.replace("row-", ""));
        expect(rows.length).toBeGreaterThan(0);
        for (const r of rows) expect(seedCodes.has(r as string)).toBe(true);
      },
      { timeout: 45_000 },
    );
  });

  fnTest(["M04.F09.I01"], "折叠展开：叶子隐现、父计数徽标恒在", async () => {
    const fixture = renderDict("/brands", "牌号维护", { dataFn: "M04.F09.I01" });
    await waitForTree(fixture);
    await waitFor(
      () => {
        fixture.detectChanges();
        expect(leafButtons().length).toBeGreaterThan(0);
      },
      { timeout: 30_000 },
    );
    fixture.detectChanges();
    const parent = parentButtons()[0]!;
    const parentBadge = parent.querySelector("[data-testid^='tree-count-']");
    const leavesBefore = leafButtons().length;
    // 折叠：叶子隐藏、父徽标仍在
    fireEvent.click(parent);
    fixture.detectChanges();
    expect(leafButtons().length).toBeLessThan(leavesBefore);
    expect(parent.querySelector("[data-testid^='tree-count-']")).toBe(parentBadge);
    // 展开：叶子回来
    fireEvent.click(parent);
    fixture.detectChanges();
    expect(leafButtons().length).toBe(leavesBefore);
  });

  fnTest(["M04.F06.I02"], "新建弹窗形状：768px 宽 + 备注 textarea rows=4", async () => {
    const fixture = renderDict("/models", "型号维护", { dataFn: "M04.F06.I01" });
    await waitForTree(fixture);
    await waitFor(
      () => {
        fixture.detectChanges();
        const btn = screen.getByRole("button", { name: "新建" });
        expect(btn).toBeTruthy();
        fireEvent.click(btn);
        fixture.detectChanges();
        expect(
          document.querySelector("mat-dialog-content, .mat-mdc-dialog-content"),
        ).toBeTruthy();
      },
      { timeout: 45_000 },
    );
    // 弹窗宽 768px（正典 w-[768px]；MatDialog width 经 OverlayRef.updateSize 落
    // .cdk-overlay-pane 内联样式；jsdom 无布局引擎，断言内联 style）
    const pane = document.querySelector<HTMLElement>(".cdk-overlay-pane");
    expect(pane).toBeTruthy();
    expect(pane!.style.width).toBe("768px");
    // 备注 textarea rows=4（正典同款形状）
    const textarea = document.querySelector<HTMLTextAreaElement>(
      "textarea[name='remark']",
    );
    expect(textarea).toBeTruthy();
    expect(textarea!.getAttribute("rows")).toBe("4");
  });
});
