// refdata-i18n ①数据孪生消费内核（Task 9，镜像 nextjs/react/vue 正典实现）。
// 签名（plan Interfaces 钉死）：pickI18n(value, i18n, locale) -> i18n?.[locale] ?? value ?? ""
// 三条铁律：
//   1. 不跨语言回退——locale 键缺失就回落基列 value，绝不取其他语言；
//   2. zh-CN 永远走基列——基列即 zh-CN，nameI18n 天然不含 zh-CN 键；
//   3. 可空全兼容——value/i18n 任一可空，全空返回空串。
export function pickI18n(
  value: string | null | undefined,
  i18n: Record<string, string> | null | undefined,
  locale: string,
): string {
  return i18n?.[locale] ?? value ?? "";
}
