// dictVerdict —— ②UI 字典：verdict 闭集枚举映射（refdata-i18n Task 12，签名
// plan 钉死，镜像 react 正典 1205ce0）。闭集：合格/符合→verdict.pass；不合格/
// 不符合→verdict.fail；未知值（—/空串/自由文本）原样返回不抛错——录入新产生
// 记录的自由文本暂回退原文（spec ② 已知边界，种子静态 demo 可接受）。
// angular 接线面=数据录入 model 卡片（报告页 verdict 已走 flow.result.* 键）。
import { MESSAGES } from "./messages";

const VERDICT_KEY_BY_VALUE: Record<string, "verdict.pass" | "verdict.fail"> = {
  合格: "verdict.pass",
  符合: "verdict.pass",
  不合格: "verdict.fail",
  不符合: "verdict.fail",
};

export function dictVerdict(value: string, locale: string): string {
  const key = VERDICT_KEY_BY_VALUE[value];
  if (!key) return value;
  const entry = (MESSAGES as Record<string, Record<string, string>>)[locale];
  return entry?.[key] ?? value;
}
