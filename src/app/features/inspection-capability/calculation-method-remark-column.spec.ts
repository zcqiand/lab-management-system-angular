// 1.B⑫ batch 3 计算方法「说明」列 Markdown 渲染（M06.F05.I01），
// 镜像 lab-react calculationMethodRemarkColumn.dom.test.tsx 真链路语义。
// react/vue 用 fixture remark；angular 真链路锚 shared 种子——种子 118 行
// 计算方法里 102 行 remark 含 $...$ 公式（如 OBJ-SP01-P2/IP-0086 的
// $R_{eH}$），KaTeX 渲染断言直接穿透真后端数据。
import { TestBed } from "@angular/core/testing";
import { waitFor } from "@testing-library/dom";
import { beforeEach, describe, expect } from "vitest";

import { fnTest } from "../../../../tests/fn";
import { installRealChain } from "../../../../tests/helpers/real-chain";
import { realChainHttpProviders } from "../../../../tests/helpers/ng-test";
import { CalculationMethodListComponent } from "./calculation-method-list";

function renderCalc(): void {
  TestBed.configureTestingModule({ providers: [realChainHttpProviders()] });
  const fixture = TestBed.createComponent(CalculationMethodListComponent);
  fixture.detectChanges();
}

beforeEach(() => {
  installRealChain();
});

describe("M06.F05 计算方法说明列（1.B⑫ batch 3）", () => {
  fnTest(
    ["M06.F05.I01"],
    "F05 列表「备注」→「说明」+ Markdown/KaTeX 公式渲染（种子锚 IP-0086）",
    async () => {
      renderCalc();
      await waitFor(() => {
        // 表头：说明 在、备注 不在（列表面；编辑弹窗 label 仍是 备注=正典同形）
        const headers = Array.from(document.querySelectorAll("th")).map((th) =>
          th.textContent?.trim(),
        );
        expect(headers).toContain("说明");
        expect(headers).not.toContain("备注");
      });
      // 种子锚行 OBJ-SP01-P2 / IP-0086：remark 含 $R_{eH}$ 等公式 → 行内 .katex
      const anchorCell = await waitFor(() => {
        const rows = Array.from(document.querySelectorAll("tbody tr"));
        const row = rows.find((tr) => (tr.textContent ?? "").includes("IP-0086"));
        expect(row).toBeTruthy();
        const katex = row!.querySelector(".katex");
        expect(katex).toBeTruthy();
        return row!;
      });
      // 普通文本不该被吞：种子 remark 中文判读语可见（markdown 渲染保文本）
      expect(anchorCell.textContent).toContain("屈服强度");
      // bypass 生效探针：KaTeX 输出的内联样式 strut 与 MathML annotation
      // 若被 Angular 净化器剥皮（style 属性/math 元素移除）即公式视觉坏——
      // 等价 react dangerouslySetInnerHTML / vue v-html 的免净语义必须钉住
      expect(anchorCell.querySelector(".katex .strut")).toBeTruthy();
      expect(
        (anchorCell.querySelector(".katex .strut") as HTMLElement).getAttribute("style"),
      ).toBeTruthy();
      expect(anchorCell.querySelector("annotation")).toBeTruthy();
    },
  );
});
