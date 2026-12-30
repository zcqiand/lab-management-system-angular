// refdata-i18n en 残留收口②：合同列表孪生列接线 dom 测试（angular 镜像，
// 正典=nextjs a088eee tests/features/contracts/contractsI18nCells.dom.test.tsx）。
// 五语 tour 截图实付（2026-12-30）：contracts 页 projectName/clientUnit/witness
// 三列裸基列渲染（种子行 project_name_i18n/client_unit_i18n/witness_i18n 已有
// en 数据）。本测试钉住：三列均经 pickI18n 按 locale 取孪生值，缺键回基列。
// 工程设施测试，不挂业务 fn ID。密闭桩（stub ContractsService，仓内
// contracts-list.spec.ts 删除失败用例同款），不连真后端。
import { TestBed } from "@angular/core/testing";
import { screen, waitFor } from "@testing-library/dom";
import { afterEach, describe, expect, it } from "vitest";
import { of } from "rxjs";

import { realChainHttpProviders } from "../../../../tests/helpers/ng-test";
import { DEFAULT_LOCALE, setLocale } from "../../../i18n";
import { ContractsService } from "../../../api/endpoints/contracts/contracts.service";
import type { Contract } from "../../../api/endpoints/model/contract";
import { ContractStatus } from "../../../api/endpoints/model/contractStatus";
import { ContractsListComponent } from "./contracts-list";

const ROW: Contract = {
  id: "CT-I18N-1",
  tenantId: "TENANT-001",
  contractCode: "HT-2026-I18N",
  clientUnit: "委托单位甲",
  clientUnitI18n: { en: "Client Unit A" },
  projectName: "工程项目甲",
  projectNameI18n: { en: "Project A" },
  constructionUnit: "施工单位甲",
  witnessUnit: "见证单位甲",
  witness: "见证人甲",
  witnessI18n: { en: "Witness A" },
  status: ContractStatus.active,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};

/** 无 witness 孪生的行（缺键回基列断言锚）。 */
const ROW_NO_WITNESS_TWIN: Contract = { ...ROW, id: "CT-I18N-2", witnessI18n: undefined };

function renderWith(rows: Contract[]) {
  TestBed.configureTestingModule({
    providers: [
      realChainHttpProviders(),
      {
        provide: ContractsService,
        useValue: {
          contractsListContracts: () => of({ items: rows, total: rows.length }),
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(ContractsListComponent);
  fixture.detectChanges();
  return fixture;
}

describe("合同列表孪生列接线（refdata-i18n en 残留收口②）", () => {
  afterEach(() => {
    setLocale(DEFAULT_LOCALE);
  });

  it("locale=en：projectName/clientUnit/witness 三列渲染英文孪生，基列退场", async () => {
    setLocale("en");
    const fixture = renderWith([ROW]);
    await waitFor(() => {
      fixture.detectChanges();
      expect(screen.getByText("Project A")).toBeTruthy();
    });
    expect(screen.getByText("Client Unit A")).toBeTruthy();
    expect(screen.getByText("Witness A")).toBeTruthy();
    expect(screen.queryByText("工程项目甲")).toBeNull();
    expect(screen.queryByText("委托单位甲")).toBeNull();
    expect(screen.queryByText("见证人甲")).toBeNull();
  });

  it("locale=en 缺键：无孪生列回基列，不跨语言不落空", async () => {
    setLocale("en");
    const fixture = renderWith([ROW_NO_WITNESS_TWIN]);
    await waitFor(() => {
      fixture.detectChanges();
      expect(screen.getByText("Project A")).toBeTruthy();
    });
    expect(screen.getByText("见证人甲")).toBeTruthy();
    expect(screen.queryByText("Witness A")).toBeNull();
  });

  it("zh-CN：基列直出（孪生无 zh-CN 键天然回落）", async () => {
    setLocale("zh-CN");
    const fixture = renderWith([ROW]);
    await waitFor(() => {
      fixture.detectChanges();
      expect(screen.getByText("工程项目甲")).toBeTruthy();
    });
    expect(screen.getByText("委托单位甲")).toBeTruthy();
    expect(screen.getByText("见证人甲")).toBeTruthy();
    expect(screen.queryByText("Project A")).toBeNull();
    expect(screen.queryByText("Client Unit A")).toBeNull();
  });
});
