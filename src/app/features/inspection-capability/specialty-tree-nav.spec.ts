// 1.B⑫ batch 3 左树导航 DOM 测试（M06.F02.I01 objects / M06.F03.I01 parameters），
// 镜像 lab-react specialtyTreeNav.dom.test.tsx 真链路语义。
//
// react/vue 用 fixture 数组 mock；angular 真链路无 mock 面——断言全部锚定
// shared 种子（globalSetup 每跑先 upsert 灌库）。种子 111 项目全有专项归属
// （专项↔项目关联 111 条），「未分类」连通集种子层面推导为空，因此参数页
// 断言 __unlinked 不存在 = 种子锚定的确定性结论（react fixture 里 P0 未分类
// 场景真库不可复现，不镜像该正向断言）。
import { TestBed } from "@angular/core/testing";
import { waitFor } from "@testing-library/dom";
import { beforeEach, describe, expect } from "vitest";

import { fnTest } from "../../../../tests/fn";
import {
  installRealChain,
  SEED,
  seedSpecialtyObjectCodes,
  seedObjectParameterCodes,
} from "../../../../tests/helpers/real-chain";
import { realChainHttpProviders } from "../../../../tests/helpers/ng-test";
import {
  InspectionCapabilityListComponent,
  type CapabilityResource,
} from "./inspection-capability-list";

function renderCapability(resource: CapabilityResource): void {
  TestBed.configureTestingModule({ providers: [realChainHttpProviders()] });
  const fixture = TestBed.createComponent(InspectionCapabilityListComponent);
  fixture.componentRef.setInput("resource", resource);
  fixture.detectChanges();
}

beforeEach(() => {
  installRealChain();
});

describe("M06 左树导航（1.B⑫ batch 3）", () => {
  fnTest(
    ["M06.F02.I01"],
    "F02 objects 页左树一级导航：专项计数=关联项目数，点击过滤右表，无未分类",
    async () => {
      renderCapability("objects");
      const sp01 = SEED.inspectionSpecialties.find((s) => s.code === "SP01");
      const sp01Count = seedSpecialtyObjectCodes("SP01").size;
      await waitFor(() => {
        const node = document.querySelector(
          "[data-testid='tree-node-SP01']",
        ) as HTMLButtonElement | null;
        expect(node).toBeTruthy();
        expect(node!.textContent).toContain(sp01!.name);
        const count = document.querySelector("[data-testid='tree-count-SP01']");
        expect(count!.textContent?.trim()).toBe(String(sp01Count));
      });
      // objects 页不挂「未分类」（服务端按专项真切片，非导航假分组）
      expect(document.querySelector("[data-testid='tree-node-__unlinked']")).toBeNull();
      // 点击专项节点 → 右表行集 ⊆ 该专项种子项目（服务端真切片）
      (
        document.querySelector("[data-testid='tree-node-SP01']") as HTMLButtonElement
      ).click();
      const allowed = seedSpecialtyObjectCodes("SP01");
      await waitFor(() => {
        const codes = Array.from(document.querySelectorAll("td .mono"))
          .map((el) => el.textContent ?? "")
          .filter((c) => c.startsWith("OBJ-"));
        expect(codes.length).toBeGreaterThan(0);
        for (const c of codes) {
          expect(allowed.has(c)).toBe(true);
        }
      });
    },
  );

  fnTest(
    ["M06.F03.I01"],
    "F03 parameters 页两级树：叶计数=挂链参数去重数，父=叶和，种子无未分类则不挂",
    async () => {
      renderCapability("parameters");
      // 种子锚：取挂链参数数最多的项目（确定性推导，不写死易变业务值）
      const byObj = new Map<string, Set<string>>();
      for (const l of SEED.inspectionObjectParameters) {
        if (!byObj.has(l.inspection_object_code)) {
          byObj.set(l.inspection_object_code, new Set());
        }
        byObj.get(l.inspection_object_code)!.add(l.inspection_parameter_code);
      }
      let anchorObj = "";
      let anchorCount = 0;
      for (const [oc, pcs] of byObj) {
        if (pcs.size > anchorCount) {
          anchorObj = oc;
          anchorCount = pcs.size;
        }
      }
      expect(anchorCount).toBeGreaterThan(0);
      // 该项目所属专项（种子关联表）
      const anchorSp = SEED.inspectionSpecialtyObjects.find(
        (l) => l.inspection_object_code === anchorObj,
      )!.inspection_specialty_code;
      // 专项父计数 = 成员叶计数之和（去重后）
      const spObjects = SEED.inspectionSpecialtyObjects
        .filter((l) => l.inspection_specialty_code === anchorSp)
        .map((l) => l.inspection_object_code);
      const spTotal = spObjects.reduce((sum, oc) => sum + (byObj.get(oc)?.size ?? 0), 0);
      // 种子「未分类」连通集（无关联且无自带专项字段）——推导期望
      const linkedObjects = new Set(
        SEED.inspectionSpecialtyObjects.map((l) => l.inspection_object_code),
      );
      const spCodes = new Set(SEED.inspectionSpecialties.map((s) => s.code));
      const unlinkedCount = SEED.inspectionObjects.filter((o) => {
        if (linkedObjects.has(o.code)) return false;
        const own = (o as { inspection_specialty_code?: string })
          .inspection_specialty_code;
        return !(own && spCodes.has(own));
      }).length;

      await waitFor(() => {
        const leaf = document.querySelector(`[data-testid='tree-node-${anchorObj}']`);
        expect(leaf).toBeTruthy();
        const leafCount = document.querySelector(
          `[data-testid='tree-count-${anchorObj}']`,
        );
        expect(leafCount!.textContent?.trim()).toBe(String(anchorCount));
        const parent = document.querySelector(`[data-testid='tree-count-${anchorSp}']`);
        expect(parent!.textContent?.trim()).toBe(String(spTotal));
        if (unlinkedCount > 0) {
          expect(
            document.querySelector("[data-testid='tree-node-__unlinked']"),
          ).toBeTruthy();
        } else {
          expect(
            document.querySelector("[data-testid='tree-node-__unlinked']"),
          ).toBeNull();
        }
      });
      // 点击叶节点 → 右表行集 = 该项目挂链参数（客户端交集）
      (
        document.querySelector(
          `[data-testid='tree-node-${anchorObj}']`,
        ) as HTMLButtonElement
      ).click();
      const allowed = seedObjectParameterCodes(anchorObj);
      await waitFor(() => {
        const codes = Array.from(document.querySelectorAll("td .mono"))
          .map((el) => el.textContent ?? "")
          .filter((c) => c.startsWith("IP-"));
        expect(codes.length).toBeGreaterThan(0);
        for (const c of codes) {
          expect(allowed.has(c)).toBe(true);
        }
      });
    },
  );
});
