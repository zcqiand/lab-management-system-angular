// refdata-i18n en 残留收口①：能力页左树派生与筛选下拉接线 dom 测试（angular
// 镜像，正典=nextjs a088eee tests/features/inspection-capability/capTreesJoinsI18n.dom.test.tsx）。
// 五语 tour 截图实付（2026-12-30）：specialty/object 有 en 孪生的行在左树分组名
// /项目叶名与专项/项目筛选下拉 option 上仍渲染中文基列（派生处裸 s.name/o.name）。
// 聚合列 nameByCode 面 angular 无此渲染面（契约实体不带 junction 聚合列，旧展示
// 列已移除；calculation-method-list 反查名 Task 12 已接）——本文件只钉树与下拉。
// 本测试钉住：树分组/叶名与筛选下拉 option 均经 pickI18n 按 locale 取孪生值；
// 缺键叶回基列不跨语言。工程设施测试，不挂业务 fn ID。
// 密闭桩（stub InspectionDictionaryService，仓内密闭桩先例同款），不连真后端。
import { TestBed } from "@angular/core/testing";
import { fireEvent, screen, waitFor } from "@testing-library/dom";
import { afterEach, describe, expect, it } from "vitest";
import { of } from "rxjs";

import { realChainHttpProviders, settle } from "../../../../tests/helpers/ng-test";
import { DEFAULT_LOCALE, setLocale } from "../../../i18n";
import { InspectionDictionaryService } from "../../../api/endpoints/inspection-dictionary/inspection-dictionary.service";
import type { InspectionSpecialty } from "../../../api/endpoints/model/inspectionSpecialty";
import type { InspectionObject } from "../../../api/endpoints/model/inspectionObject";
import type { InspectionParameter } from "../../../api/endpoints/model/inspectionParameter";
import {
  InspectionCapabilityListComponent,
  type CapabilityResource,
} from "./inspection-capability-list";

// 夹具局部放宽（仓内 inspectionCapabilityI18n.spec.ts SEED 放大同款）：树/下拉
// 派生只吃 code/name/nameI18n 三字段，整实体必填集与本测试无关。
const SPECIALTIES = [
  {
    code: "SP01",
    name: "建筑材料及构配件",
    nameI18n: { en: "Construction materials and components" },
  },
] as unknown as InspectionSpecialty[];
const OBJECTS = [
  { code: "OB01", name: "水泥", nameI18n: { en: "Cement" } },
  { code: "OB02", name: "未灌译文对象" },
] as unknown as InspectionObject[];
const PARAMETERS: InspectionParameter[] = [];

function dictStub() {
  return {
    inspectionDictionaryListObjects: () => of({ items: OBJECTS, total: OBJECTS.length }),
    inspectionDictionaryListSpecialties: () =>
      of({ items: SPECIALTIES, total: SPECIALTIES.length }),
    inspectionDictionaryListParameters: () =>
      of({ items: PARAMETERS, total: PARAMETERS.length }),
    inspectionDictionaryListStandards: () => of({ items: [], total: 0 }),
    inspectionDictionaryListSpecialtyObjectLinks: () => of({ items: [] }),
    inspectionDictionaryListObjectParameterLinks: () => of({ items: [] }),
    inspectionDictionaryListObjectStandardLinks: () => of({ items: [] }),
    inspectionDictionaryListStandardParameterLinks: () => of({ items: [] }),
  };
}

function renderCapability(resource: CapabilityResource) {
  TestBed.configureTestingModule({
    providers: [
      realChainHttpProviders(),
      { provide: InspectionDictionaryService, useValue: dictStub() },
    ],
  });
  const fixture = TestBed.createComponent(InspectionCapabilityListComponent);
  fixture.componentRef.setInput("resource", resource);
  fixture.detectChanges();
  return fixture;
}

describe("能力页左树与筛选下拉接线（refdata-i18n en 残留收口①）", () => {
  afterEach(() => {
    setLocale(DEFAULT_LOCALE);
  });

  it("objects 页 locale=en：专项下拉 option 渲染英文孪生", async () => {
    setLocale("en");
    const fixture = renderCapability("objects");
    await waitFor(() => {
      fixture.detectChanges();
      expect(screen.getByText("Cement")).toBeTruthy();
    });
    // 打开专项筛选下拉 → option 经 pickI18n 渲染 en 孪生
    fireEvent.click(screen.getByRole("combobox", { name: "检测专项筛选" }));
    await settle(fixture);
    await waitFor(() => {
      expect(
        screen.getByRole("option", { name: "Construction materials and components" }),
      ).toBeTruthy();
    });
    expect(screen.queryByText("建筑材料及构配件")).toBeNull();
  });

  it("parameters 页 locale=en：左树专项分组名与项目叶名渲染英文孪生，缺键叶回基列", async () => {
    setLocale("en");
    const fixture = renderCapability("parameters");
    await waitFor(() => {
      fixture.detectChanges();
      // 树分组名（专项）与叶名（项目）均 en
      expect(screen.getByText("Construction materials and components")).toBeTruthy();
      expect(screen.getByText("Cement")).toBeTruthy();
    });
    // 缺 en 键叶：回基列，不跨语言不落空
    expect(screen.getByText("未灌译文对象")).toBeTruthy();
    expect(screen.queryByText("建筑材料及构配件")).toBeNull();
    expect(screen.queryByText("水泥")).toBeNull();
  });

  it("parameters 页 zh-CN：树分组/叶名基列直出（孪生无 zh-CN 键天然回落）", async () => {
    setLocale("zh-CN");
    const fixture = renderCapability("parameters");
    await waitFor(() => {
      fixture.detectChanges();
      expect(screen.getByText("建筑材料及构配件")).toBeTruthy();
      expect(screen.getByText("水泥")).toBeTruthy();
    });
    expect(screen.queryByText("Construction materials and components")).toBeNull();
    expect(screen.queryByText("Cement")).toBeNull();
  });
});
