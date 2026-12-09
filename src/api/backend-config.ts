// 后端配置 — 移植自 lab-management-system-react/src/api/backend-config.ts（REQ-2026-031）。
// 差异：无 Vite import.meta.env —— IS_PROD_BUILD 用 Angular isDevMode() 判
//（ng serve=dev 端口表 / ng build 默认 configuration=production → prod 域名表），
// env.VITE_API_BASE_URL 通道无构建期注入点，dev 默认值即常量 "http://localhost:5201"。
// env 回落语义对齐 lab-react src/lib/env.ts：apiMode 默认 "nextjs"、
// saasBaseUrl 默认 http://localhost:5101（SSO 跳板展示用）。
//
// 七栈注册表（2026-12-07 人裁批，镜像 lab-react 3f3c9fe 同批裁定；同族镜像
// =saas-angular 9a7b71d）。入列判据=CT TARGETS 全契约管理后端 + prod 域名
// 探活（2026-12-04 七 lab 域名全过，见 suite commit ffc1107 入列批）。不入列
// 挂账：kotlin/ktor（5209，契约缺面 /api/samples 404）、django（5213，未进
// deploy 链）、rules（5214，五域服务非整站后端）、print（5215，独立渲染器
// 无家族登录端点）。dev 端口 SSOT：multi-repo-family.md §6（5200 段 = lab）；
// prod 域名 SSOT：家族档案 lab.md。
//
// 独立服务面并存语义：rules / print / saas 三面不进切换器注册表——它们不是
// 「家族整站后端」候选，而是跨域直连的专用服务（rules 域微服务 / print 渲染
// 服务 / SSO IdP 展示地址），各自的 IS_PROD_BUILD 分流函数（getRulesApiUrl /
// getPrintApiUrl / getSaasBaseUrl）与注册表正交并存，互不吞并。
//
// 语义（镜像 react 3f3c9fe）：
//   - KNOWN_BACKENDS 是唯一合法后端集合（msw 仓 2026-09-17 已删，不在列）；
//   - 覆盖持久化在 localStorage（lab.backend.override = mode），读不到/非法时
//     归一真默认 nextjs（1.C-4 起无独立「env 默认」档，DEFAULT_BACKEND_KEY）；
//   - override 命中按构建选表（react 3f3c9fe 同款）：dev 构建 → KNOWN_BACKENDS
//     端口表，prod 构建 → PROD_BACKENDS 域名表（prod 下 override 也生效，不再
//     指回 localhost——此前「prod 构建下 override 不生效」的收窄随扩容批废止）；
//   - 切换由 BackendSwitcher 负责：写覆盖 + 清本机会话（跨后端 token 不通用，
//     陈旧 token 会 401）+ 整页刷新，见 state/auth-store.service.ts clearPersistedSession。
//
// 读取必须惰性 + try/catch：本模块被 node 测试环境（无 window）与浏览器共用。

import { isDevMode } from "@angular/core";

export type BackendMode =
  "nextjs" | "aspnetcore" | "springboot" | "rails" | "fastapi" | "laravel" | "go";

export interface BackendEntry {
  mode: BackendMode;
  label: string;
  baseUrl: string;
}

const BACKEND_LABELS: Record<BackendMode, string> = {
  nextjs: "Next.js API",
  aspnetcore: "ASP.NET Core",
  springboot: "Spring Boot",
  rails: "Rails API",
  fastapi: "FastAPI",
  laravel: "Laravel",
  go: "Go API",
};

/** 家族七栈注册表 dev 表（端口 SSOT：multi-repo-family.md §6，5200 段 = lab） */
export const KNOWN_BACKENDS: BackendEntry[] = (
  [
    ["nextjs", 5201],
    ["aspnetcore", 5204],
    ["springboot", 5205],
    ["rails", 5206],
    ["fastapi", 5207],
    ["laravel", 5210],
    ["go", 5211],
  ] as const
).map(([mode, port]) => ({
  mode,
  label: BACKEND_LABELS[mode],
  baseUrl: `http://localhost:${port}`,
}));

/** prod 域名表（ng build production 时经 knownBackendsFor(true) 启用）。
 *  prod URL 真源=各仓 .env.production / deploy vhost，此处是索引。 */
const PROD_BACKENDS: BackendEntry[] = KNOWN_BACKENDS.map((b) => ({
  ...b,
  baseUrl: `https://lab-${b.mode}.xiangru.uk`,
}));

/** isProd 纯函数选表（react 3f3c9fe 正典形状）：dev=端口表 / prod=域名表 */
export function knownBackendsFor(isProd: boolean): BackendEntry[] {
  return isProd ? PROD_BACKENDS : KNOWN_BACKENDS;
}

function IS_PROD_BUILD(): boolean {
  return !isDevMode();
}

/** 切换器可见项：按构建形态选表，模块装载时定格（saas-angular
 *  SELECTABLE_BACKENDS 同款；整页刷新是切换的唯一出口，运行中不会变档）。 */
export const SELECTABLE_BACKENDS: BackendEntry[] = knownBackendsFor(IS_PROD_BUILD());

/** 真默认后端（1.C-4 2026-12-09 人裁五裁之一①②，正典 saasp acb0443）：浏览器
 *  未选/无效 key 一律归一到它，「env 默认」档从切换器退役。本仓是 lab 家族前端，
 *  真默认 = nextjs 同源栈（:5201 / lab-nextjs.xiangru.uk）。 */
export const DEFAULT_BACKEND_KEY: BackendMode = "nextjs";

/** env 派生缺省（lab-react src/lib/env.ts 的 apiBaseUrl/apiMode 默认值等价物）。
 *  dev = 真 nextjs :5201；prod = 家族 prod 域名（isDevMode 判构建形态）。
 *  1.C-4 起缺省即真默认归一（DEFAULT_BACKEND_KEY），不再是独立「env 默认」档。 */
function envBackend(): BackendEntry {
  const mode: BackendMode = DEFAULT_BACKEND_KEY;
  const table = knownBackendsFor(IS_PROD_BUILD());
  return {
    mode,
    label: BACKEND_LABELS[mode],
    baseUrl: table.find((b) => b.mode === mode)!.baseUrl,
  };
}

const OVERRIDE_KEY = "lab.backend.override";

function readOverride(): BackendMode | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    const raw = window.localStorage.getItem(OVERRIDE_KEY);
    if (!raw) return null;
    return raw in BACKEND_LABELS ? (raw as BackendMode) : null;
  } catch {
    return null;
  }
}

/** 当前活动后端：localStorage 覆盖优先，否则归一真默认 nextjs（1.C-4）。
 *  覆盖命中按构建选表（react 3f3c9fe 同款）：dev 构建 → KNOWN_BACKENDS
 *  端口表，prod 构建 → PROD_BACKENDS 域名表；无覆盖或覆盖 key 非法（旧档
 *  legacy-nginx 等）→ envBackend() 归一 DEFAULT_BACKEND_KEY。 */
export function getActiveBackend(): BackendEntry {
  const override = readOverride();
  if (override) {
    return knownBackendsFor(IS_PROD_BUILD()).find((b) => b.mode === override)!;
  }
  return envBackend();
}

export function getApiBaseUrl(): string {
  return getActiveBackend().baseUrl;
}

export function getApiMode(): string {
  return getActiveBackend().mode;
}

/** SaaS 多租户多应用身份平台展示地址（SSO 跳板说明行用；真跳转走 lab 后端
 *  authorize 端点）。独立服务面（IdP），不在切换器注册表——见文件头并存语义。 */
export function getSaasBaseUrl(): string {
  return IS_PROD_BUILD() ? "https://saas-nextjs.xiangru.uk" : "http://localhost:5101";
}

/** rules 域微服务（rules 域直连镜像批 2026-12-06，镜像 react bc68603 同名批）。
 *  rules 域 8 组端点（calculation-methods / technical-requirements /
 *  param-interfaces / report-name-interfaces / report-names / catalog / calc /
 *  inspection{standards,parameters,links/standard-parameter}）浏览器跨域直连
 *  rules 5214（rules 侧 CORS 白名单放行本仓 dev origin :5212）；分流判定 SSOT
 *  见 src/api/rules-dispatch.ts。独立服务面（五域微服务，非整站后端候选），
 *  不在切换器注册表——见文件头并存语义。angular 无构建期 env 注入点——
 *  IS_PROD_BUILD() 构建形态判（getSaasBaseUrl 同款），deploy 链接入时 prod
 *  域名即取真值。 */
export function getRulesApiUrl(): string {
  return IS_PROD_BUILD() ? "https://lab-rules.xiangru.uk" : "http://localhost:5214";
}

/** print 渲染服务（print 渲染服务 SPA 直连移植批 2026-12-07，镜像 react fc6c504，
 *  nextjs 7262ce0 语义正典）。报告预览三步链（GET /api/print/templates 反查
 *  templateCode → GET /templates/{code}/schema fieldKeys → POST /render）浏览器
 *  跨域直连 print 5215（print 侧 CORS 白名单放行本仓 dev/prod origin，print 仓
 *  8a63d0d + e742dfa）；Bearer JWT 随直连请求透传。独立服务面（纯渲染器，
 *  无家族登录端点，不进切换器注册表——见文件头并存语义，切换器扩容批不得
 *  吞并此面）。angular 无构建期 env 注入点——IS_PROD_BUILD() 构建形态判
 *  （getRulesApiUrl 同款），deploy 链接入时 prod 域名即取真值。 */
export function getPrintApiUrl(): string {
  return IS_PROD_BUILD() ? "https://lab-print.xiangru.uk" : "http://localhost:5215";
}

/** 写运行时覆盖；注册表外 mode 直接 throw（防脏值静默失效） */
export function setBackendOverride(mode: BackendMode): void {
  if (!(mode in BACKEND_LABELS)) throw new Error(`unknown backend mode: ${mode}`);
  if (typeof window === "undefined" || !window.localStorage) return;
  window.localStorage.setItem(OVERRIDE_KEY, mode);
}

export function clearBackendOverride(): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    window.localStorage.removeItem(OVERRIDE_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * OAuth 2.0 client_id（LoginPage authorize/callback 用）。
 * 契约必填参数，但真 client_id 由 lab 后端 env 权威持有（springboot
 * LAB_SAAS_CLIENT_ID；nextjs SAAS_OAUTH_CLIENT_ID），前端传的值会被后端忽略，
 * saas authorize 端点按库值 'lab-management' 查 oauth_client（2026-09-14 实测）。
 * Angular 无构建期 env 注入点（见文件头），故以常量承载——不是 demo 字面量
 * 兜底：这是本应用（lab-management）的固定自标识，ADR-0019 禁的是租户/用户等
 * 业务身份缺失时猜值（同 saas-angular LOGIN_CLIENT_ID="saas-console" 先例）。
 */
export const SAAS_CLIENT_ID = "lab-management";
