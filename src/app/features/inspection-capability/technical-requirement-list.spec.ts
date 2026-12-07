// M06.F06 技术要求维护 DOM 测试（REQ-2026-031 L-T1②，移植自
// lab-management-system-react/tests/features/inspection-capability/
// inspectionCapabilityPages.dom.test.tsx M06.F06 段，真链路语义 1:1）。
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { screen, waitFor } from "@testing-library/dom";
import { beforeEach, describe, expect } from "vitest";

import { fnTest } from "../../../../tests/fn";
import { installRealChain } from "../../../../tests/helpers/real-chain";
import { realChainHttpProviders } from "../../../../tests/helpers/ng-test";
import { typeInto } from "../../../../tests/helpers/ng-test";
import { TechnicalRequirementListComponent } from "./technical-requirement-list";

function renderTech(): ComponentFixture<TechnicalRequirementListComponent> {
  TestBed.configureTestingModule({ providers: [realChainHttpProviders()] });
  const fixture = TestBed.createComponent(TechnicalRequirementListComponent);
  fixture.detectChanges();
  return fixture;
}

beforeEach(() => {
  installRealChain();
});

describe("M06.F06 技术要求维护", () => {
  fnTest(["M06.F06.I01"], "F06 渲染标题 + 4 维筛选（牌号/型号/等级/规格）", async () => {
    renderTech();
    // B6 加载态：整页 PageLoading 门控后，标题/筛选随数据一起出现 → waitFor 断言
    await waitFor(() => {
      expect(screen.getByText("技术要求维护")).toBeTruthy();
      expect(screen.getByLabelText("牌号筛选")).toBeTruthy();
      expect(screen.getByLabelText("型号筛选")).toBeTruthy();
      expect(screen.getByLabelText("等级筛选")).toBeTruthy();
      expect(screen.getByLabelText("规格筛选")).toBeTruthy();
    });
  });

  fnTest(
    ["M06.F06.I01", "M06.F06.I02", "M06.F06.I03", "M06.F06.I04", "M06.F06.I05"],
    "F06 锚位语义正主（④批 B2）：新建=I03/编辑=I04/弹窗保存=I02/删除=I05",
    async () => {
      const fixture = renderTech();
      await waitFor(() => {
        expect(screen.getByText("新建技术要求")).toBeTruthy();
        const rows = screen.getAllByRole("row");
        expect(rows.length).toBeGreaterThan(1);
      });
      // 新建钮 = I03（创建语义正主；react TechnicalRequirementList 278 同形）
      // 注：mat-button 文本在内层 span，data-fn 在 button 元素上 → getByRole 取钮
      expect(
        screen.getByRole("button", { name: "新建技术要求" }).getAttribute("data-fn"),
      ).toBe("M06.F06.I03");
      // 行内编辑钮 = I04（更新语义正主；react 338 同形）
      const editBtns = screen
        .getAllByRole("button", { name: /^编辑 / })
        .map((b) => b.getAttribute("data-fn"));
      expect(editBtns.length).toBeGreaterThan(0);
      for (const fn of editBtns) expect(fn).toBe("M06.F06.I04");
      // 行内删除钮 = I05（既有语义不变）
      const delBtns = screen
        .getAllByRole("button", { name: /^删除 / })
        .map((b) => b.getAttribute("data-fn"));
      expect(delBtns.length).toBeGreaterThan(0);
      for (const fn of delBtns) expect(fn).toBe("M06.F06.I05");
      // 弹窗保存钮 = I02（react 527 同形；照抄正典，树 I02=技术要求详情 的
      // react code/tree 不一致在册不翻案）
      (screen.getByRole("button", { name: "新建技术要求" }) as HTMLElement).click();
      fixture.detectChanges();
      await waitFor(() => {
        const saveBtn = screen.getByRole("button", { name: "保存" });
        expect(saveBtn.getAttribute("data-fn")).toBe("M06.F06.I02");
      });
    },
  );

  fnTest(["M06.F06.I01"], "F06 4 维筛选输入可达（input 事件模拟）", async () => {
    renderTech();
    const brand = await waitFor(() => {
      const el = screen.getByLabelText("牌号筛选") as HTMLInputElement;
      return el;
    });
    typeInto(brand, "P·O 42.5");
    expect(brand.value).toBe("P·O 42.5");
  });
});
