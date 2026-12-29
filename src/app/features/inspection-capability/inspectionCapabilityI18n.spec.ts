// refdata-i18n Task 9 Step 3：参考数据域 pickI18n 展示接线 dom 测试（angular 仓）。
// 真链路基座（installRealChain + TestBed + realChainHttpProviders，仓内既有正典形状；
// msw 不存在，jsdom 直连真 nextjs :5201）。断言锚=shared 种子行：
//   - specialties：种子行带 name_i18n（Task 7 灌五语）→ setLocale('en') 后渲染英文；
//   - brands：种子行无 i18n 孪生 → setLocale('en') 后仍渲染中文基列（缺键回退，
//     不跨语言回退的真链路证）。
// 工程设施测试，不挂业务 fn ID（nextjs Task 5 同款裁定）。
import { TestBed, type ComponentFixture } from "@angular/core/testing";
import { screen, waitFor } from "@testing-library/dom";
import { beforeEach, describe, expect, it } from "vitest";

import { installRealChain, SEED } from "../../../../tests/helpers/real-chain";
import { setLocale } from "../../../i18n";
import { realChainHttpProviders } from "../../../../tests/helpers/ng-test";
import {
  InspectionCapabilityListComponent,
  type CapabilityResource,
} from "./inspection-capability-list";
import { CategoryDictListComponent } from "../dicts/category-dict-list";

/** 种子行（含 name_i18n 五语孪生；SEED 导出类型未含此字段，局部放宽）。 */
const SP01 = SEED.inspectionSpecialties[0] as unknown as {
  code: string;
  name: string;
  name_i18n: Record<string, string>;
};

/** 牌号种子行（无 i18n 孪生 → en 回退基列；取首 object OBJ-SP01-P1 下首行）。 */
const BRAND_P1 = {
  code: "BR-OBJ-SP01-P1-auto-1774b972",
  name: "P·I",
};

const WAIT = { timeout: 8000 };

function renderCapability(
  resource: CapabilityResource,
): ComponentFixture<InspectionCapabilityListComponent> {
  TestBed.configureTestingModule({ providers: [realChainHttpProviders()] });
  const fixture = TestBed.createComponent(InspectionCapabilityListComponent);
  fixture.componentRef.setInput("resource", resource);
  fixture.detectChanges();
  return fixture;
}

function renderDict(
  endpoint: string,
  title: string,
): ComponentFixture<CategoryDictListComponent> {
  TestBed.configureTestingModule({ providers: [realChainHttpProviders()] });
  const fixture = TestBed.createComponent(CategoryDictListComponent);
  fixture.componentRef.setInput("endpoint", endpoint);
  fixture.componentRef.setInput("title", title);
  fixture.detectChanges();
  return fixture;
}

beforeEach(() => {
  installRealChain();
});

describe("specialties 页 nameI18n 展示接线（refdata-i18n Task 9）", () => {
  it("zh-CN 基列直出 → setLocale(en) 即变：种子 en 孪生渲染英文", async () => {
    const fixture = renderCapability("specialties");
    await waitFor(() => {
      expect(screen.getByText("检测专项维护")).toBeTruthy();
      expect(screen.getByText(SP01.name)).toBeTruthy();
    }, WAIT);
    // 前置：接线前 en 不出现（种子 en 值渲染即接线生效的信号）
    expect(screen.queryByText(SP01.name_i18n["en"])).toBeNull();

    setLocale("en");
    fixture.detectChanges();
    await waitFor(
      () => expect(screen.getByText(SP01.name_i18n["en"])).toBeTruthy(),
      WAIT,
    );
    // en 命中：中文基列整体退场（9 行种子全带五语孪生）
    expect(screen.queryByText(SP01.name)).toBeNull();
  });
});

describe("brands 页 name/remark 展示接线（refdata-i18n Task 9）", () => {
  it("种子行无 i18n 孪生 → setLocale(en) 后仍渲染基列（缺键回退，不跨语言）", async () => {
    const fixture = renderDict("/brands", "牌号维护");
    // 左树默认选中首个 object（OBJ-SP01-P1）→ 拉其牌号列表
    await waitFor(() => expect(screen.getByText(BRAND_P1.name)).toBeTruthy(), WAIT);
    // 前置：en 下同名基列仍直出（种子行无孪生）
    expect(screen.getAllByText(BRAND_P1.name).length).toBeGreaterThan(0);

    setLocale("en");
    fixture.detectChanges();
    await waitFor(() => expect(screen.getByText("牌号维护")).toBeTruthy(), WAIT);
    // 缺 en 键：回退中文基列（不跨语言、不落空串）
    expect(screen.getAllByText(BRAND_P1.name).length).toBeGreaterThan(0);
  });
});
