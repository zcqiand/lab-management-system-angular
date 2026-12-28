// 内页波 R-D1 接样列表/详情页词条 spec（2026-12-28，正典 lab-nextjs inner-receipt-list/
// inner-receipt-detail，镜像 lab-react / lab-vue R-D1 同构测试意图）。
// 覆盖：receipts.*/receipt.retest.* 与 receiptDetail.* 目录 zh-CN 逐字断言
// （含 angular 本仓化两键：receipts.deleteTitle=删除接样 /
// receipts.deleteConfirm=确认删除接样单 {code}？…）+ en 正典/占位符形状 +
// 六语键集对齐。
// 不挂功能 ID（i18n 面属横切 chrome，1.A⑯ 人裁先例同款）。
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { DEFAULT_LOCALE, setLocale } from "../../i18n";
import { RECEIPT_DETAIL_MESSAGES } from "../../i18n/inner-receipt-detail-messages";
import { RECEIPT_LIST_MESSAGES } from "../../i18n/inner-receipt-list-messages";

beforeEach(() => {
  setLocale(DEFAULT_LOCALE);
});

afterEach(() => {
  setLocale(DEFAULT_LOCALE);
});

describe("内页波 R-D1 目录（receipts / receipt.retest）", () => {
  it("zh-CN 与 angular 既有字面量逐字一致（deleteTitle/deleteConfirm 本仓化）", () => {
    expect(RECEIPT_LIST_MESSAGES["zh-CN"]["receipts.title"]).toBe("接样管理");
    expect(RECEIPT_LIST_MESSAGES["zh-CN"]["receipts.new"]).toBe("新建接样");
    expect(RECEIPT_LIST_MESSAGES["zh-CN"]["receipts.submitted"]).toBe("已提交");
    expect(RECEIPT_LIST_MESSAGES["zh-CN"]["receipts.saveFailed"]).toBe(
      "保存失败：{message}",
    );
    expect(RECEIPT_LIST_MESSAGES["zh-CN"]["receipts.deleteFailed"]).toBe(
      "删除失败：{message}",
    );
    // 本仓化：angular 删除确认弹窗标题是「删除接样」，react 正典是「删除确认」
    expect(RECEIPT_LIST_MESSAGES["zh-CN"]["receipts.deleteTitle"]).toBe("删除接样");
    // 本仓化：angular 弹窗正文是「确认删除接样单 {code}？」，react 正典是「确定删除接样「{code}」？」
    expect(RECEIPT_LIST_MESSAGES["zh-CN"]["receipts.deleteConfirm"]).toBe(
      "确认删除接样单 {code}？其下样品与检测记录将一并删除。",
    );
    expect(RECEIPT_LIST_MESSAGES["zh-CN"]["receipts.sampleSource.construction"]).toBe(
      "施工送检",
    );
    expect(RECEIPT_LIST_MESSAGES["zh-CN"]["receipts.sampleSource.site"]).toBe("现场抽样");
    expect(RECEIPT_LIST_MESSAGES["zh-CN"]["receipts.sampleSource.supervision"]).toBe(
      "监督抽查",
    );
    expect(RECEIPT_LIST_MESSAGES["zh-CN"]["receipts.testCategory.entrust"]).toBe(
      "委托检验",
    );
    expect(RECEIPT_LIST_MESSAGES["zh-CN"]["receipts.testCategory.witness"]).toBe(
      "见证取样",
    );
    expect(RECEIPT_LIST_MESSAGES["zh-CN"]["receipts.testCategory.supervision"]).toBe(
      "监督抽查",
    );
    expect(RECEIPT_LIST_MESSAGES["zh-CN"]["receipt.retest.none"]).toBe("无");
    expect(RECEIPT_LIST_MESSAGES["zh-CN"]["receipt.retest.double"]).toBe("双倍复验");
    expect(RECEIPT_LIST_MESSAGES["zh-CN"]["receipt.retest.original"]).toBe("原样复验");
    expect(RECEIPT_LIST_MESSAGES["zh-CN"]["receipts.contractsLoadFailed"]).toBe(
      "合同列表加载失败：{message}",
    );
  });

  it("en 正典 + 占位符形状 + 六语键集对齐", () => {
    expect(RECEIPT_LIST_MESSAGES.en["receipts.title"]).toBe("Receipt Management");
    expect(RECEIPT_LIST_MESSAGES.en["receipts.new"]).toBe("New Receipt");
    expect(RECEIPT_LIST_MESSAGES.en["receipts.deleteConfirm"]).toBe(
      'Delete receipt "{code}"? Its samples and test records will also be deleted.',
    );
    expect(RECEIPT_LIST_MESSAGES.en["receipts.saveFailed"]).toBe(
      "Save failed: {message}",
    );
    const keys = Object.keys(RECEIPT_LIST_MESSAGES["zh-CN"]).sort();
    expect(keys.length).toBe(17);
    for (const locale of ["zh-TW", "en", "ja", "de", "es"] as const) {
      expect(Object.keys(RECEIPT_LIST_MESSAGES[locale]).sort()).toEqual(keys);
    }
  });
});

describe("内页波 R-D1 目录（receiptDetail）", () => {
  it("zh-CN 与 angular 既有字面量逐字一致（零本仓化）", () => {
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.title"]).toBe("详情信息");
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.preview"]).toBe("报告预览");
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.close"]).toBe("关闭");
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.loadFailed"]).toBe("加载失败");
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.commissionCode"]).toBe(
      "委托书编号：",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.commissionDate"]).toBe(
      "委托日期：",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.projectName"]).toBe(
      "工程名称：",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.clientUnit"]).toBe(
      "委托单位：",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.buildingUnit"]).toBe(
      "建设单位：",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.supervisorUnit"]).toBe(
      "监理单位：",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.constructionUnit"]).toBe(
      "施工单位：",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.witnessUnit"]).toBe(
      "见证单位：",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.witness"]).toBe("见证人：");
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.inspector"]).toBe("送检人：");
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.samplingLocation"]).toBe(
      "取样地点：",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.receivedBy"]).toBe("接样人：");
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.reportCategory"]).toBe(
      "报告类别：",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.testCategory"]).toBe(
      "检测类别：",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.sampleSource"]).toBe(
      "样品来源：",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.contractId"]).toBe(
      "合同 ID：",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.flowStatus"]).toBe(
      "流程状态：",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.result"]).toBe("检测结果：");
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.assignee"]).toBe(
      "检测负责人：",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.plannedTestDate"]).toBe(
      "计划检测日期：",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.reportCode"]).toBe(
      "报告编号：",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.pageTitle"]).toBe(
      "接样单详情 — {code}",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.back"]).toBe("返回");
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.flowHistory"]).toBe(
      "流程历史",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.flowHistoryEmpty"]).toBe(
      "（暂无流程操作记录）",
    );
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.operator"]).toBe("操作人：");
    expect(RECEIPT_DETAIL_MESSAGES["zh-CN"]["receiptDetail.reason"]).toBe("备注：");
  });

  it("en 正典 + 占位符形状 + 六语键集对齐", () => {
    expect(RECEIPT_DETAIL_MESSAGES.en["receiptDetail.title"]).toBe("Details");
    expect(RECEIPT_DETAIL_MESSAGES.en["receiptDetail.pageTitle"]).toBe(
      "Receipt Detail — {code}",
    );
    expect(RECEIPT_DETAIL_MESSAGES.en["receiptDetail.preview"]).toBe("Report Preview");
    expect(RECEIPT_DETAIL_MESSAGES.en["receiptDetail.flowHistoryEmpty"]).toBe(
      "(No flow operation records)",
    );
    const keys = Object.keys(RECEIPT_DETAIL_MESSAGES["zh-CN"]).sort();
    expect(keys.length).toBe(50);
    for (const locale of ["zh-TW", "en", "ja", "de", "es"] as const) {
      expect(Object.keys(RECEIPT_DETAIL_MESSAGES[locale]).sort()).toEqual(keys);
    }
  });
});
