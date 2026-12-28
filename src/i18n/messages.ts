// 界面文案目录（六语：zh-CN / zh-TW / en / ja / de / es）。
//
// 2026-12-26 多语言镜像波（方案 A：只翻译 UI chrome，测试/演示数据保持中文）。
// 默认 zh-CN，保持既有测试断言与选择器不变；键集合由 zh-CN 类型强制对齐，
// 占位符集合由 tests/i18n/i18n.test.ts 钉住。
// 2026-12-28 内页波 R-A：壳层/共享词条由 inner-messages.ts 合并展开（正典
// lab-nextjs inner-*-messages.ts，镜像源 lab-react）。

import { INNER_MESSAGES } from "./inner-messages";

export const LOCALES = ["zh-CN", "zh-TW", "en", "ja", "de", "es"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "zh-CN";

export const LANGUAGE_NAMES: Record<Locale, string> = {
  "zh-CN": "简体中文",
  "zh-TW": "繁體中文",
  en: "English",
  ja: "日本語",
  de: "Deutsch",
  es: "Español",
};

const zhCN = {
  "language.switch": "界面语言",
  "backend.switch": "后端（运行时切换）",
  "backend.currentTitle": "当前后端：{label} · {baseUrl}",
  "app.title": "建筑工程实验室管理系统",
  "login.subtitle": "SSO 登录（OAuth 2.0 授权码模式）",
  "login.flowHint":
    "流程：lab /login → saas /authorize → saas 登录 → 带 code 回 lab /login → lab 后端换 token",
  "login.demoBackend": "demo 后端：",
  "login.platformSuffix": " · SaaS 多租户多应用身份平台：{saasBaseUrl}",
  "login.status.checking": "检查登录态…",
  "login.status.redirecting":
    "未登录，正在跳 SaaS 多租户多应用身份平台（backend={backend}）…",
  "login.status.ssoDisabled":
    "当前 backend（{backend}）未启用 SSO，请检查 VITE_API_BASE_URL",
  "login.status.authorizeUrlMissing": "authorizeUrl 缺失，请检查 saas 配置",
  "login.status.authorizeFailed": "SSO 跳转失败（{message}）",
  "login.status.stateInvalid": "state 校验失败（可能 session 过期或被攻击），请重新登录",
  "login.status.exchangingToken": "拿到 saas code，正在换 token…",
  "login.status.noToken": "code 换 token 失败：响应无 token",
  "login.status.exchangeFailed": "code 换 token 失败（{message}）",
  "login.status.ssoBroken":
    "检测到 SSO 重定向环（saas 端返回 /undefined 字面量），已停止自动跳转",
  "login.status.backendChanged": "检测到后端已切换（{backend}），正在对新后端重走 SSO…",
  ...INNER_MESSAGES["zh-CN"],
} as const;

export type MessageKey = keyof typeof zhCN;

const zhTW: Record<MessageKey, string> = {
  "language.switch": "介面語言",
  "backend.switch": "後端（執行時切換）",
  "backend.currentTitle": "目前後端：{label} · {baseUrl}",
  "app.title": "建築工程實驗室管理系統",
  "login.subtitle": "SSO 登入（OAuth 2.0 授權碼模式）",
  "login.flowHint":
    "流程：lab /login → saas /authorize → saas 登入 → 帶 code 回 lab /login → lab 後端換 token",
  "login.demoBackend": "demo 後端：",
  "login.platformSuffix": " · SaaS 多租戶多應用身分平台：{saasBaseUrl}",
  "login.status.checking": "檢查登入狀態…",
  "login.status.redirecting":
    "未登入，正在跳 SaaS 多租戶多應用身分平台（backend={backend}）…",
  "login.status.ssoDisabled":
    "目前 backend（{backend}）未啟用 SSO，請檢查 VITE_API_BASE_URL",
  "login.status.authorizeUrlMissing": "authorizeUrl 缺少，請檢查 saas 設定",
  "login.status.authorizeFailed": "SSO 跳轉失敗（{message}）",
  "login.status.stateInvalid": "state 驗證失敗（可能 session 過期或被攻擊），請重新登入",
  "login.status.exchangingToken": "已取得 saas code，正在交換 token…",
  "login.status.noToken": "code 換 token 失敗：回應無 token",
  "login.status.exchangeFailed": "code 換 token 失敗（{message}）",
  "login.status.ssoBroken":
    "偵測到 SSO 重新導向迴圈（saas 端回傳 /undefined 字面量），已停止自動跳轉",
  "login.status.backendChanged": "偵測到後端已切換（{backend}），正在對新後端重走 SSO…",
  ...INNER_MESSAGES["zh-TW"],
};

const en: Record<MessageKey, string> = {
  "language.switch": "Language",
  "backend.switch": "Backend (switch at runtime)",
  "backend.currentTitle": "Current backend: {label} · {baseUrl}",
  "app.title": "Construction Lab Management System",
  "login.subtitle": "SSO sign-in (OAuth 2.0 authorization code flow)",
  "login.flowHint":
    "Flow: lab /login → SaaS /authorize → SaaS sign-in → return to lab /login with code → lab backend exchanges for token",
  "login.demoBackend": "Demo backend: ",
  "login.platformSuffix":
    " · SaaS multi-tenant multi-app identity platform: {saasBaseUrl}",
  "login.status.checking": "Checking sign-in status...",
  "login.status.redirecting":
    "Not signed in, redirecting to SaaS multi-tenant multi-app identity platform (backend={backend})...",
  "login.status.ssoDisabled":
    "SSO is not enabled for the current backend ({backend}). Check VITE_API_BASE_URL.",
  "login.status.authorizeUrlMissing":
    "authorizeUrl is missing. Check the SaaS configuration.",
  "login.status.authorizeFailed": "SSO redirect failed ({message})",
  "login.status.stateInvalid":
    "State verification failed (session may have expired or been tampered with). Please sign in again.",
  "login.status.exchangingToken": "Received SaaS code, exchanging for token...",
  "login.status.noToken": "Failed to exchange code for token: response has no token",
  "login.status.exchangeFailed": "Failed to exchange code for token ({message})",
  "login.status.ssoBroken":
    "Detected an SSO redirect loop (SaaS returned the literal /undefined). Automatic redirect stopped.",
  "login.status.backendChanged":
    "Backend switch detected ({backend}). Restarting SSO with the new backend...",
  ...INNER_MESSAGES.en,
};

const ja: Record<MessageKey, string> = {
  "language.switch": "表示言語",
  "backend.switch": "バックエンド（実行時切替）",
  "backend.currentTitle": "現在のバックエンド：{label} · {baseUrl}",
  "app.title": "建築工学実験室管理システム",
  "login.subtitle": "SSO ログイン（OAuth 2.0 認可コードフロー）",
  "login.flowHint":
    "フロー：lab /login → saas /authorize → saas ログイン → code 付きで lab /login に戻る → lab バックエンドで token 交換",
  "login.demoBackend": "デモバックエンド：",
  "login.platformSuffix":
    " · SaaS マルチテナント・マルチアプリ ID プラットフォーム：{saasBaseUrl}",
  "login.status.checking": "ログイン状態を確認中...",
  "login.status.redirecting":
    "未ログインのため SaaS マルチテナント・マルチアプリ ID プラットフォームへリダイレクト中（backend={backend}）...",
  "login.status.ssoDisabled":
    "現在のバックエンド（{backend}）では SSO が有効ではありません。VITE_API_BASE_URL を確認してください。",
  "login.status.authorizeUrlMissing":
    "authorizeUrl がありません。msw / saas の設定を確認してください。",
  "login.status.authorizeFailed": "SSO リダイレクトに失敗しました（{message}）",
  "login.status.stateInvalid":
    "state の検証に失敗しました（セッションの期限切れまたは改ざんの可能性があります）。もう一度ログインしてください。",
  "login.status.exchangingToken": "SaaS の code を取得しました。token と交換中...",
  "login.status.noToken": "code の token 交換に失敗：応答に token がありません",
  "login.status.exchangeFailed": "code の token 交換に失敗（{message}）",
  "login.status.ssoBroken":
    "SSO リダイレクトループを検出しました（SaaS がリテラル /undefined を返しました）。自動リダイレクトを停止しました。",
  "login.status.backendChanged":
    "バックエンドの切り替えを検出しました（{backend}）。新しいバックエンドで SSO をやり直しています...",
  ...INNER_MESSAGES.ja,
};

const de: Record<MessageKey, string> = {
  "language.switch": "Sprache",
  "backend.switch": "Backend (zur Laufzeit wechseln)",
  "backend.currentTitle": "Aktuelles Backend: {label} · {baseUrl}",
  "app.title": "Bauingenieur-Laborverwaltungssystem",
  "login.subtitle": "SSO-Anmeldung (OAuth 2.0 Authorization Code Flow)",
  "login.flowHint":
    "Ablauf: lab /login → SaaS /authorize → SaaS-Anmeldung → mit Code zurück zu lab /login → lab-Backend tauscht Token",
  "login.demoBackend": "Demo-Backend: ",
  "login.platformSuffix":
    " · SaaS Identity-Plattform für mehrere Mandanten und Apps: {saasBaseUrl}",
  "login.status.checking": "Anmeldestatus wird geprüft...",
  "login.status.redirecting":
    "Nicht angemeldet, Weiterleitung zur SaaS-Plattform für mehrere Mandanten und Apps (backend={backend})...",
  "login.status.ssoDisabled":
    "SSO ist für das aktuelle Backend ({backend}) nicht aktiviert. Bitte VITE_API_BASE_URL prüfen.",
  "login.status.authorizeUrlMissing":
    "authorizeUrl fehlt. Bitte msw-/SaaS-Konfiguration prüfen.",
  "login.status.authorizeFailed": "SSO-Weiterleitung fehlgeschlagen ({message})",
  "login.status.stateInvalid":
    "State-Prüfung fehlgeschlagen (Sitzung abgelaufen oder manipuliert). Bitte melden Sie sich erneut an.",
  "login.status.exchangingToken": "SaaS-Code erhalten, Token wird ausgetauscht...",
  "login.status.noToken":
    "Code-Token-Austausch fehlgeschlagen: Antwort enthält kein Token",
  "login.status.exchangeFailed": "Code-Token-Austausch fehlgeschlagen ({message})",
  "login.status.ssoBroken":
    "SSO-Weiterleitungsschleife erkannt (SaaS hat das Literal /undefined zurückgegeben). Automatische Weiterleitung gestoppt.",
  "login.status.backendChanged":
    "Backend-Wechsel erkannt ({backend}). SSO wird mit dem neuen Backend neu gestartet...",
  ...INNER_MESSAGES.de,
};

const es: Record<MessageKey, string> = {
  "language.switch": "Idioma",
  "backend.switch": "Backend (cambio en tiempo de ejecución)",
  "backend.currentTitle": "Backend actual: {label} · {baseUrl}",
  "app.title": "Sistema de gestión de laboratorio de ingeniería civil",
  "login.subtitle": "Inicio de sesión SSO (flujo de código de autorización OAuth 2.0)",
  "login.flowHint":
    "Flujo: lab /login → SaaS /authorize → inicio de sesión SaaS → vuelve a lab /login con el código → el backend de lab canjea el token",
  "login.demoBackend": "Backend de demostración: ",
  "login.platformSuffix":
    " · Plataforma de identidad SaaS multiinquilino y multiaplicación: {saasBaseUrl}",
  "login.status.checking": "Comprobando estado de sesión...",
  "login.status.redirecting":
    "Sesión no iniciada, redirigiendo a la plataforma de identidad SaaS multiinquilino y multiaplicación (backend={backend})...",
  "login.status.ssoDisabled":
    "SSO no está habilitado para el backend actual ({backend}). Revise VITE_API_BASE_URL.",
  "login.status.authorizeUrlMissing":
    "Falta authorizeUrl. Revise la configuración de msw / SaaS.",
  "login.status.authorizeFailed": "Error al redirigir a SSO ({message})",
  "login.status.stateInvalid":
    "Falló la verificación de state (la sesión puede haber caducado o haber sido manipulada). Inicie sesión de nuevo.",
  "login.status.exchangingToken": "Código de SaaS recibido, canjeando por token...",
  "login.status.noToken":
    "Error al canjear el código por token: la respuesta no contiene token",
  "login.status.exchangeFailed": "Error al canjear el código por token ({message})",
  "login.status.ssoBroken":
    "Se detectó un bucle de redirección SSO (SaaS devolvió el literal /undefined). Se detuvo la redirección automática.",
  "login.status.backendChanged":
    "Se detectó un cambio de backend ({backend}). Reiniciando SSO con el nuevo backend...",
  ...INNER_MESSAGES.es,
};

export const MESSAGES: Record<Locale, Record<MessageKey, string>> = {
  "zh-CN": zhCN,
  "zh-TW": zhTW,
  en,
  ja,
  de,
  es,
};
