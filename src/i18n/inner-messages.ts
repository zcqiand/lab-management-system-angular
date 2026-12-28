// 六语内页波组合目录（Wave R-A：壳层/共享；后续 R-B 字典/合同、R-C 流程/
// 任务/报告/汇总、R-D1 接样逐域并入）。
// 词条正典=lab-nextjs inner-*-messages.ts，随 lab-react 镜像源复制；
// zh-CN 本仓化差异见各目录内注记（angular R-A 无本仓化：shell.logout=登出
// 与正典同文）。按域模块拆文件以控制单文件体积；此处按语言合并，
// 由 messages.ts 展开进六语主目录，键集合与占位符对齐由 i18n spec 钉住。

import { COMMON_MESSAGES } from "./inner-common-messages";
import { SHELL_MESSAGES } from "./inner-shell-messages";

function merge<L extends "zh-CN" | "zh-TW" | "en" | "ja" | "de" | "es">(locale: L) {
  return {
    ...COMMON_MESSAGES[locale],
    ...SHELL_MESSAGES[locale],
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
