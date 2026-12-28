// 内页波 R-C 流程/任务/报告/汇总页词条 spec（2026-12-28，正典 lab-nextjs inner-flow/
// task-report/dashboard，镜像 lab-react / lab-vue R-C 同构测试意图）。
// 覆盖：flow./task./report./dash. 目录 zh-CN 逐字断言（含 angular 本仓化两键：
// task.title=任务分配 / report.archive.submit=归档完成）+ en 正典/占位符形状 +
// 六语键集对齐 + flowStageLabel 目录化双语。
// 不挂功能 ID（i18n 面属横切 chrome，1.A⑯ 人裁先例同款）。
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { DEFAULT_LOCALE, setLocale } from "../../i18n";
import { DASHBOARD_MESSAGES } from "../../i18n/inner-dashboard-messages";
import { FLOW_MESSAGES } from "../../i18n/inner-flow-messages";
import { TASK_REPORT_MESSAGES } from "../../i18n/inner-task-report-messages";
import { flowStageLabel } from "../lib/flow-labels";

beforeEach(() => {
  setLocale(DEFAULT_LOCALE);
});

afterEach(() => {
  setLocale(DEFAULT_LOCALE);
});

describe("内页波 R-C 目录（flow）", () => {
  it("zh-CN 与 angular 既有字面量逐字一致（零本仓化）", () => {
    expect(FLOW_MESSAGES["zh-CN"]["flow.stage.receiving"]).toBe("接样中");
    expect(FLOW_MESSAGES["zh-CN"]["flow.stage.task_assignment"]).toBe("分配中");
    expect(FLOW_MESSAGES["zh-CN"]["flow.stage.completed"]).toBe("已归档");
    expect(FLOW_MESSAGES["zh-CN"]["flow.result.pass"]).toBe("合格");
    expect(FLOW_MESSAGES["zh-CN"]["flow.result.fail"]).toBe("不合格");
    expect(FLOW_MESSAGES["zh-CN"]["flow.category.steel"]).toBe("钢材");
    expect(FLOW_MESSAGES["zh-CN"]["flow.action.return"]).toBe("退回");
    expect(FLOW_MESSAGES["zh-CN"]["flow.filter.all"]).toBe("全部");
    expect(FLOW_MESSAGES["zh-CN"]["flow.col.commissionCode"]).toBe("委托书编号");
    expect(FLOW_MESSAGES["zh-CN"]["flow.col.result"]).toBe("检测结果");
  });

  it("en 正典 + 占位符形状 + 六语键集对齐", () => {
    expect(FLOW_MESSAGES.en["flow.stage.receiving"]).toBe("Receiving");
    expect(FLOW_MESSAGES.en["flow.result.pass"]).toBe("Pass");
    expect(FLOW_MESSAGES.en["flow.actionNotice"]).toBe("{action} {count} item(s)");
    expect(FLOW_MESSAGES.en["flow.emptyStage"]).toBe('No documents in stage "{stage}"');
    const keys = Object.keys(FLOW_MESSAGES["zh-CN"]).sort();
    for (const locale of ["zh-TW", "en", "ja", "de", "es"] as const) {
      expect(Object.keys(FLOW_MESSAGES[locale]).sort()).toEqual(keys);
    }
  });
});

describe("内页波 R-C 目录（task / report）", () => {
  it("zh-CN 与 angular 既有字面量逐字一致（task.title / report.archive.submit 本仓化）", () => {
    // 本仓化：angular 页面标题是「任务分配」，react 正典是「任务安排」
    expect(TASK_REPORT_MESSAGES["zh-CN"]["task.title"]).toBe("任务分配");
    expect(TASK_REPORT_MESSAGES["zh-CN"]["task.assign"]).toBe("安排");
    expect(TASK_REPORT_MESSAGES["zh-CN"]["task.cancel"]).toBe("取消任务");
    expect(TASK_REPORT_MESSAGES["zh-CN"]["task.cancelFailed"]).toBe(
      "取消失败：{message}",
    );
    expect(TASK_REPORT_MESSAGES["zh-CN"]["task.saveFailed"]).toBe("保存失败：{message}");
    expect(TASK_REPORT_MESSAGES["zh-CN"]["task.assignee"]).toBe("检测人员");
    expect(TASK_REPORT_MESSAGES["zh-CN"]["task.plannedDate"]).toBe("计划检测日期");
    expect(TASK_REPORT_MESSAGES["zh-CN"]["task.unassigned"]).toBe("待安排");
    expect(TASK_REPORT_MESSAGES["zh-CN"]["task.assigneePlaceholder"]).toBe("如：张三");
    expect(TASK_REPORT_MESSAGES["zh-CN"]["task.dialogTitle"]).toBe("任务安排 — {code}");
    expect(TASK_REPORT_MESSAGES["zh-CN"]["report.review.title"]).toBe("报告审核");
    expect(TASK_REPORT_MESSAGES["zh-CN"]["report.review.submit"]).toBe("审核通过");
    expect(TASK_REPORT_MESSAGES["zh-CN"]["report.approve.title"]).toBe("报告批准");
    expect(TASK_REPORT_MESSAGES["zh-CN"]["report.approve.submit"]).toBe("批准");
    expect(TASK_REPORT_MESSAGES["zh-CN"]["report.issue.title"]).toBe("报告发放");
    expect(TASK_REPORT_MESSAGES["zh-CN"]["report.issue.submit"]).toBe("发放");
    expect(TASK_REPORT_MESSAGES["zh-CN"]["report.archive.title"]).toBe("报告归档");
    // 本仓化：angular 归档页按钮是「归档完成」，react 正典是「归档」
    expect(TASK_REPORT_MESSAGES["zh-CN"]["report.archive.submit"]).toBe("归档完成");
  });

  it("en 正典 + 占位符形状 + 六语键集对齐", () => {
    expect(TASK_REPORT_MESSAGES.en["task.title"]).toBe("Task Assignment");
    expect(TASK_REPORT_MESSAGES.en["task.dialogTitle"]).toBe("Task Assignment — {code}");
    expect(TASK_REPORT_MESSAGES.en["report.archive.submit"]).toBe("Archive");
    const keys = Object.keys(TASK_REPORT_MESSAGES["zh-CN"]).sort();
    for (const locale of ["zh-TW", "en", "ja", "de", "es"] as const) {
      expect(Object.keys(TASK_REPORT_MESSAGES[locale]).sort()).toEqual(keys);
    }
  });
});

describe("内页波 R-C 目录（dash）", () => {
  it("zh-CN 与 angular 既有字面量逐字一致（零本仓化）", () => {
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.summaryTitle"]).toBe("报告汇总");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.summaryDesc"]).toBe(
      "M05.F01 报告汇总表（按报告类别 categoryCode 过滤）",
    );
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.categoryLabel"]).toBe("报告类别");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.category.rc"]).toBe("建材检测（RC）");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.status.receiving"]).toBe("接样");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.status.completed"]).toBe("已完成");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.stage.pending_collect"]).toBe("待取样");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.stage.issued"]).toBe("已签发");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.material.rebar"]).toBe("钢筋");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.totalLine"]).toBe("共 {count} 条 — {name}");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.total"]).toBe("合计 {count} 项");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.draftCount"]).toBe("草稿：{count}");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.metricsTitle"]).toBe("核心指标");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.todayTests"]).toBe("今日试验总数");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.unit"]).toBe("项");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.reportOutput"]).toBe("报告产出量");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.generated"]).toBe("已生成：");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.pendingReview"]).toBe("待审核：");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.issued"]).toBe("已签发：");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.qualifiedRate"]).toBe("检测合格率");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.funnelTitle"]).toBe("试验任务状态");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.noTasks"]).toBe("当前无任务");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.loading"]).toBe("载入中…");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.summaryLoadFailed"]).toBe("汇总加载失败");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.noReports"]).toBe("暂无报告");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.noReportsDesc"]).toBe(
      "该类别下还没有接样单",
    );
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.contractCount"]).toBe("合同数");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.pendingTaskCount"]).toBe("待办任务");
    expect(DASHBOARD_MESSAGES["zh-CN"]["dash.byStatus"]).toBe("按状态分布");
  });

  it("en 正典 + 占位符形状 + 六语键集对齐", () => {
    expect(DASHBOARD_MESSAGES.en["dash.summaryTitle"]).toBe("Report Summary");
    expect(DASHBOARD_MESSAGES.en["dash.totalLine"]).toBe("{count} items — {name}");
    expect(DASHBOARD_MESSAGES.en["dash.generated"]).toBe("Generated: ");
    expect(DASHBOARD_MESSAGES.en["dash.draftCount"]).toBe("Draft: {count}");
    const keys = Object.keys(DASHBOARD_MESSAGES["zh-CN"]).sort();
    for (const locale of ["zh-TW", "en", "ja", "de", "es"] as const) {
      expect(Object.keys(DASHBOARD_MESSAGES[locale]).sort()).toEqual(keys);
    }
  });
});

describe("flowStageLabel 目录化", () => {
  it("zh 默认接样中 → setLocale(en) 即时重译 Receiving", () => {
    expect(flowStageLabel("receiving")).toBe("接样中");
    setLocale("en");
    expect(flowStageLabel("receiving")).toBe("Receiving");
    setLocale("zh-CN");
    expect(flowStageLabel("task_assignment")).toBe("分配中");
  });
});
