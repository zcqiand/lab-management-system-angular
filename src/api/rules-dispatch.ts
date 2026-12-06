// rules 域直连判定（镜像 lab-nextjs src/api/rules-dispatch.ts，spec 2026-11-23
// rules 域直连改造 Task 3；react 镜像批 bc68603；angular 镜像批 2026-12-06——
// 2026-11-24 nextjs 30 route 删除后本仓码表/标准/技术要求/参数界面/报告名称等
// 真链路测试打 nextjs :5201 全落 catch-all HTML，items 恒空，L4 在册红 15 例）。
//
// 背景：rules 域 8 组端点原走 nextjs 同名 route 自读 PG；2026-11-23 Task 6 随
// 同源代理删除，nextjs 同名 route 已物理移除，基准形状 = 浏览器直连 rules 服务
// （dev http://localhost:5214 / prod https://lab-rules.xiangru.uk）。本模块是
// 前缀判定的唯一 SSOT，apiBaseUrlInterceptor（functional interceptor，唯一
// transport 接线点——orval 生成物全走 inject(HttpClient) 相对路径）统一经
// resolveRulesBase 分流。
//
// 前缀清单是**具体路径**，禁用 /api/inspection 整段——inspection 域里 objects /
// specialties / links/object-* 仍归 nextjs，只有 standards / parameters /
// links/standard-parameter 三组搬去 rules。带尾斜杠的前缀（/api/catalog/ 等）
// 锁死边界，防止 /api/calculator 这类相邻路由被前缀粘连误命中。
import { getRulesApiUrl } from "./backend-config";

export const RULES_DOMAIN_PREFIXES: readonly string[] = [
  "/api/calculation-methods",
  "/api/technical-requirements",
  "/api/param-interfaces",
  "/api/report-name-interfaces",
  "/api/report-names",
  "/api/catalog/",
  "/api/calc/",
  "/api/inspection/standards",
  "/api/inspection/parameters",
  "/api/inspection/links/standard-parameter",
];

/** path 命中 rules 域返回 true（调用方把 baseURL 换成 getRulesApiUrl()）。 */
export function isRulesDomain(path: string): boolean {
  return RULES_DOMAIN_PREFIXES.some((p) => path.startsWith(p));
}

/**
 * interceptor 层分流：命中 rules 域返回 rules base，其余返回 null（保持现行
 * getApiBaseUrl 链路不变——调用方只在非 null 时覆写前缀）。
 */
export function resolveRulesBase(path: string): string | null {
  return isRulesDomain(path) ? getRulesApiUrl() : null;
}
