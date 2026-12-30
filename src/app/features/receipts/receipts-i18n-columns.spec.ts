// refdata-i18n en 残留收口③：flow 列表孪生列 + 接样单详情字段接线 dom 测试
// （angular 镜像，正典=nextjs a088eee tests/features/flow-pipeline/
// flowColumnsI18n.dom.test.tsx；详情面 nextjs 走 ReceiptDetailPage 同批接线）。
// 五语 tour 截图实付（2026-12-30）：接样列表 testCategory 列裸基列渲染；详情页
// 委托/取样/检测类别等字段裸基列（sample_receipts 各 *_i18n 已有 en 数据）。
// 结构差异注记：nextjs FlowStagePage 的 Received By 列 angular 列表无此渲染面
// （receivedBy 只在详情页出现，本文件详情用例盖到）。
// 本测试钉住：列表列与详情字段均经 pickI18n 按 locale 取孪生值，缺键回基列。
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
import type { FlowStatus } from "../../../api/endpoints/model/flowStatus";
import { ReceiptsListComponent } from "./receipts-list";
import { ReceiptDetailComponent } from "./receipt-detail";

const ROW: SampleReceipt = {
  id: "RC-I18N-1",
  tenantId: "TENANT-001",
  contractId: "CT-1",
  commissionCode: "WS-2026-I18N",
  commissionDate: "2026-12-30",
  categoryCode: "RN01",
  projectName: "工程项目甲",
  clientUnit: "委托单位甲",
  testCategory: "见证取样",
  testCategoryI18n: { en: "Witness sampling" },
  receivedBy: "收样员甲",
  receivedByI18n: { en: "Receiver A" },
  sampleSource: "施工送检",
  sampleSourceI18n: { en: "Site submission" },
  flowStatus: "receiving" as FlowStatus,
  flowHistory: [],
  createdAt: "2026-12-30T00:00:00Z",
  updatedAt: "2026-12-30T00:00:00Z",
};

/** 详情用整行：12 个孪生字段全带（除 supervisorUnit 故意缺键做回退锚）。 */
const DETAIL_ROW: SampleReceipt = {
  ...ROW,
  id: "RC-I18N-D",
  commissionCode: "WS-2026-I18ND",
  clientUnitI18n: { en: "Client Unit A" },
  buildingUnit: "建设单位甲",
  buildingUnitI18n: { en: "Building Unit A" },
  supervisorUnit: "监理单位甲",
  constructionUnit: "施工单位甲",
  constructionUnitI18n: { en: "Construction Unit A" },
  witnessUnit: "见证单位甲",
  witnessUnitI18n: { en: "Witnessing Unit A" },
  samplingLocation: "取样地点甲",
  samplingLocationI18n: { en: "Sampling Location A" },
  witness: "见证人甲",
  witnessI18n: { en: "Witness A" },
  inspector: "取样员甲",
  inspectorI18n: { en: "Inspector A" },
};

/** 列表宿主挂载：RouterLink 需要 Router（realChainProviders 路由表 + TestHost，
 *  仓内 receipt-detail.spec.ts 同款形状）。 */
async function renderList(): Promise<ComponentFixture<TestHostComponent>> {
  TestBed.configureTestingModule({
    imports: [TestHostComponent],
    providers: [
      realChainProviders([{ path: "receipts", component: ReceiptsListComponent }]),
      {
        provide: ReceiptsService,
        useValue: { receiptsListReceipts: () => of({ items: [ROW], total: 1 }) },
      },
      {
        provide: ContractsService,
        useValue: { contractsListContracts: () => of({ items: [], total: 0 }) },
      },
      {
        provide: ReportNamesService,
        useValue: { reportNamesListReportNames: () => of({ items: [], total: 0 }) },
      },
    ],
  });
  const fixture = TestBed.createComponent(TestHostComponent);
  await TestBed.inject(Router).navigateByUrl("/receipts");
  await settle(fixture);
  return fixture;
}

describe("接样列表孪生列接线（refdata-i18n en 残留收口③）", () => {
  afterEach(() => {
    setLocale(DEFAULT_LOCALE);
  });

  it("locale=en：检测类别列渲染英文孪生，基列退场", async () => {
    setLocale("en");
    const fixture = await renderList();
    await waitFor(() => {
      fixture.detectChanges();
      expect(screen.getByText("Witness sampling")).toBeTruthy();
    });
    expect(screen.queryByText("见证取样")).toBeNull();
  });

  it("zh-CN：检测类别列基列直出（孪生无 zh-CN 键天然回落）", async () => {
    setLocale("zh-CN");
    const fixture = await renderList();
    await waitFor(() => {
      fixture.detectChanges();
      expect(screen.getByText("见证取样")).toBeTruthy();
    });
    expect(screen.queryByText("Witness sampling")).toBeNull();
  });
});

describe("接样单详情孪生字段接线（refdata-i18n en 残留收口③）", () => {
  let fixture: ComponentFixture<TestHostComponent>;

  afterEach(() => {
    setLocale(DEFAULT_LOCALE);
  });

  async function renderDetail(id: string): Promise<void> {
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [
        realChainProviders([{ path: "receipts/:id", component: ReceiptDetailComponent }]),
        {
          provide: ReceiptsService,
          useValue: { receiptsGetReceipt: () => of(DETAIL_ROW) },
        },
      ],
    });
    window.history.replaceState({}, "", `/receipts/${id}`);
    fixture = TestBed.createComponent(TestHostComponent);
    await TestBed.inject(Router).navigateByUrl(`/receipts/${id}`);
    await settle(fixture);
  }

  it("locale=en：委托/取样/检测类别/收样人字段渲染英文孪生", async () => {
    setLocale("en");
    await renderDetail(DETAIL_ROW.id);
    await waitFor(() => {
      expect(screen.getByText("Client Unit A")).toBeTruthy();
    });
    expect(screen.getByText("Building Unit A")).toBeTruthy();
    expect(screen.getByText("Sampling Location A")).toBeTruthy();
    expect(screen.getByText("Witness sampling")).toBeTruthy();
    expect(screen.getByText("Receiver A")).toBeTruthy();
    expect(screen.getByText("Site submission")).toBeTruthy();
    // 有孪生的字段基列退场
    expect(screen.queryByText("委托单位甲")).toBeNull();
    expect(screen.queryByText("见证取样")).toBeNull();
  });

  it("locale=en 缺键：supervisorUnit 回基列，不跨语言不落空", async () => {
    setLocale("en");
    await renderDetail(DETAIL_ROW.id);
    await waitFor(() => {
      expect(screen.getByText("Client Unit A")).toBeTruthy();
    });
    expect(screen.getByText("监理单位甲")).toBeTruthy();
  });

  it("zh-CN：详情字段基列直出（孪生无 zh-CN 键天然回落）", async () => {
    setLocale("zh-CN");
    await renderDetail(DETAIL_ROW.id);
    await waitFor(() => {
      expect(screen.getByText("委托单位甲")).toBeTruthy();
    });
    expect(screen.getByText("见证取样")).toBeTruthy();
    expect(screen.getByText("收样员甲")).toBeTruthy();
    expect(screen.queryByText("Client Unit A")).toBeNull();
  });
});
