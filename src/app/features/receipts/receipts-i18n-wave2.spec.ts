// refdata-i18n en 残留收口④：接样列表 projectName/clientUnit 列 + 合同下拉、
// 流程三页 projectName 列接线 dom 测试（angular 补笔，正典=nextjs f8f6550
// tests/features/receipts/receiptFormContractI18n.dom.test.tsx）。
// 五语 tour 截图实付（2026-12-30）后的收尾 sweep：四组件裸基列渲染
// （sample_receipts.project_name_i18n / client_unit_i18n 契约已有 en 数据）。
// 本测试钉住：列表列与下拉 option 均经 pickI18n 按 locale 取孪生值，缺键回
// 基列；表单 input 预填值是数据面不接 i18n（不在此测）。
// 工程设施测试，不挂业务 fn ID。密闭桩（stub ReceiptsService 等），不连真后端。
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Router } from "@angular/router";
import { screen, waitFor } from "@testing-library/dom";
import { afterEach, describe, expect, it } from "vitest";
import { of } from "rxjs";

import {
  TestHostComponent,
  realChainProviders,
  settle,
} from "../../../../tests/helpers/ng-test";
import { DEFAULT_LOCALE, setLocale } from "../../../i18n";
import { ContractsService } from "../../../api/endpoints/contracts/contracts.service";
import { ReceiptsService } from "../../../api/endpoints/receipts/receipts.service";
import { ReportNamesService } from "../../../api/endpoints/report-names/report-names.service";
import type { SampleReceipt } from "../../../api/endpoints/model/sampleReceipt";
import type { Contract } from "../../../api/endpoints/model/contract";
import type { FlowStatus } from "../../../api/endpoints/model/flowStatus";
import { ReceiptsListComponent } from "./receipts-list";
import { ReportReviewPageComponent } from "../../pages/report-review-page";
import { TaskAssignmentListComponent } from "../task-assignment/task-assignment-list";
import { DataEntryComponent } from "../data-entry/data-entry";

const ROW: SampleReceipt = {
  id: "RC-I18N-W2",
  tenantId: "TENANT-001",
  contractId: "CT-1",
  commissionCode: "WS-2026-W2",
  commissionDate: "2026-12-30",
  categoryCode: "RN01",
  projectName: "工程项目乙",
  projectNameI18n: { en: "Project B" },
  clientUnit: "委托单位乙",
  clientUnitI18n: { en: "Client Unit B" },
  testCategory: "见证取样",
  receivedBy: "收样员乙",
  sampleSource: "施工送检",
  flowStatus: "receiving" as FlowStatus,
  flowHistory: [],
  createdAt: "2026-12-30T00:00:00Z",
  updatedAt: "2026-12-30T00:00:00Z",
};

const CONTRACT: Contract = {
  id: "CT-I18N-1",
  contractCode: "CT-2026-01",
  projectName: "工程项目丙",
  projectNameI18n: { en: "Project C" },
  clientUnit: "委托单位丙",
  clientUnitI18n: { en: "Client Unit C" },
  status: "active",
  createdAt: "",
  updatedAt: "",
} as unknown as Contract;

/** 四页共用宿主挂载（route path + ReceiptsService 桩；下拉用例另挂 ContractsService）。 */
async function renderPage(
  path: string,
  component: unknown,
  extraProviders: Record<string, unknown>[] = [],
): Promise<ComponentFixture<TestHostComponent>> {
  TestBed.configureTestingModule({
    imports: [TestHostComponent],
    providers: [
      realChainProviders([{ path, component: component as never }]),
      {
        provide: ReceiptsService,
        useValue: {
          receiptsListReceipts: () => of({ items: [ROW], total: 1 }),
          receiptsGetReceipt: () => of(ROW),
        },
      },
      ...extraProviders,
    ],
  });
  const fixture = TestBed.createComponent(TestHostComponent);
  await TestBed.inject(Router).navigateByUrl(`/${path}`);
  await settle(fixture);
  return fixture;
}

describe("接样列表孪生列与合同下拉接线（refdata-i18n en 残留收口④）", () => {
  afterEach(() => {
    setLocale(DEFAULT_LOCALE);
  });

  it("locale=en：projectName/clientUnit 列渲染英文孪生，基列退场", async () => {
    setLocale("en");
    const fixture = await renderPage("receipts", ReceiptsListComponent);
    await waitFor(() => {
      fixture.detectChanges();
      expect(screen.getByText("Project B")).toBeTruthy();
    });
    expect(screen.getByText("Client Unit B")).toBeTruthy();
    expect(screen.queryByText("工程项目乙")).toBeNull();
    expect(screen.queryByText("委托单位乙")).toBeNull();
  });

  it("locale=en：新建弹窗合同下拉 option 渲染英文孪生", async () => {
    setLocale("en");
    const fixture = await renderPage("receipts", ReceiptsListComponent, [
      {
        provide: ContractsService,
        useValue: { contractsListContracts: () => of({ items: [CONTRACT], total: 1 }) },
      },
      {
        provide: ReportNamesService,
        useValue: { reportNamesListReportNames: () => of({ items: [], total: 0 }) },
      },
    ]);
    const newBtn = document.querySelector<HTMLButtonElement>(
      'button[data-fn="M03.F01.I03"]',
    )!;
    expect(newBtn).toBeTruthy();
    newBtn.click();
    fixture.detectChanges();
    await waitFor(() => {
      const opts = [...screen.queryAllByRole("option")];
      expect(opts.some((o) => o.textContent?.includes("Project C"))).toBe(true);
    });
    expect(
      [...screen.getAllByRole("option")].some((o) =>
        o.textContent?.includes("工程项目丙"),
      ),
    ).toBe(false);
  });

  it("zh-CN：列表列基列直出（孪生无 zh-CN 键天然回落）", async () => {
    setLocale("zh-CN");
    const fixture = await renderPage("receipts", ReceiptsListComponent);
    await waitFor(() => {
      fixture.detectChanges();
      expect(screen.getByText("工程项目乙")).toBeTruthy();
    });
    expect(screen.getByText("委托单位乙")).toBeTruthy();
    expect(screen.queryByText("Project B")).toBeNull();
  });
});

describe("流程三页 projectName 列接线（refdata-i18n en 残留收口④）", () => {
  afterEach(() => {
    setLocale(DEFAULT_LOCALE);
  });

  async function expectEnTwin(path: string, component: unknown): Promise<void> {
    setLocale("en");
    const fixture = await renderPage(path, component);
    await waitFor(() => {
      fixture.detectChanges();
      expect(screen.getByText("Project B")).toBeTruthy();
    });
    expect(screen.queryByText("工程项目乙")).toBeNull();
    setLocale(DEFAULT_LOCALE);
  }

  it("report-review：projectName 列渲染英文孪生", async () => {
    await expectEnTwin("report-review", ReportReviewPageComponent);
  });

  it("task-assignment：projectName 列渲染英文孪生", async () => {
    await expectEnTwin("task-assignment", TaskAssignmentListComponent);
  });

  it("data-entry：projectName 列渲染英文孪生", async () => {
    await expectEnTwin("data-entry", DataEntryComponent);
  });
});
