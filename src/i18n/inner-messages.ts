// 六语内页波组合目录（Wave R-A：壳层/共享；R-B：字典/合同；R-C：流程/任务/
// 报告/汇总；R-D1：接样列表/详情）。
// 词条正典=lab-nextjs inner-*-messages.ts，随 lab-react 镜像源复制；
// zh-CN 本仓化差异见各目录内注记（angular R-A 无本仓化：shell.logout=登出
// 与正典同文；R-B contracts 委托日期两键本仓化；R-C task.title=任务分配 /
// report.archive.submit=归档完成两键本仓化；R-D1 receipts.deleteTitle=删除接样 /
// receipts.deleteConfirm=确认删除接样单 {code}？两键本仓化）。按域模块拆文件以控制单文件
// 体积；此处按语言合并，由 messages.ts 展开进六语主目录，键集合与占位符对齐
// 由 i18n spec 钉住。

import { COMMON_MESSAGES } from "./inner-common-messages";
import { SHELL_MESSAGES } from "./inner-shell-messages";
import { DICT_MESSAGES } from "./inner-dict-messages";
import { CONTRACTS_MESSAGES } from "./inner-contracts-messages";
import { FLOW_MESSAGES } from "./inner-flow-messages";
import { TASK_REPORT_MESSAGES } from "./inner-task-report-messages";
import { DASHBOARD_MESSAGES } from "./inner-dashboard-messages";
import { RECEIPT_LIST_MESSAGES } from "./inner-receipt-list-messages";
import { RECEIPT_DETAIL_MESSAGES } from "./inner-receipt-detail-messages";
import { VERDICT_MESSAGES } from "./inner-verdict-messages";

function merge<L extends "zh-CN" | "zh-TW" | "en" | "ja" | "de" | "es">(locale: L) {
  return {
    ...COMMON_MESSAGES[locale],
    ...SHELL_MESSAGES[locale],
    ...DICT_MESSAGES[locale],
    ...CONTRACTS_MESSAGES[locale],
    ...FLOW_MESSAGES[locale],
    ...TASK_REPORT_MESSAGES[locale],
    ...DASHBOARD_MESSAGES[locale],
    ...RECEIPT_LIST_MESSAGES[locale],
    ...RECEIPT_DETAIL_MESSAGES[locale],
    ...VERDICT_MESSAGES[locale],
  };
}

export const INNER_MESSAGES = {
  "zh-CN": merge("zh-CN"),
  "zh-TW": merge("zh-TW"),
  en: merge("en"),
  ja: merge("ja"),
  de: merge("de"),
  es: merge("es"),
} as const;
