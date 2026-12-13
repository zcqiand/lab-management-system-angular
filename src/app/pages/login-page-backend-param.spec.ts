// 1.C-5 接收端钉——OAuth 回跳 ?backend= 参数落地（2026-12-13 人裁，正典镜像
// lab-nextjs login/page.tsx 接收端：state 校验通过后才落地，防伪造 URL 翻用户
// 后端偏好；无效 key 忽略；基址变化时清残留对新后端重走 SSO）。
//
// TestBed 行为钉：AuthStoreService signal 桩（anonymous 态触发 SSO effect）+
// AuthService observable 桩（callback/authorize 可编程）；基址应用在拦截器
// （调用时实时读），重走断言钉在「覆盖已落地 + authorize 已再发 + callback 未发」。
// 切换器面不挂功能 ID（1.A⑯ 人裁先例：dev 诊断工具）。
import { TestBed } from "@angular/core/testing";
import { Router } from "@angular/router";
import { of } from "rxjs";
import { describe, expect, it, beforeEach, vi } from "vitest";
import { LoginPageComponent } from "./login-page";
import { AuthStoreService } from "../../state/auth-store.service";
import { AuthService } from "../../api/endpoints/auth/auth.service";

const OVERRIDE_KEY = "lab.backend.override";

const LOGIN_OK = {
  token: "sso-jwt-1",
  refreshToken: "rt-1",
  user: { id: "u1", username: "admin" },
  tenants: [{ tenantId: "t-a", code: "ACME", name: "甲公司" }],
};

interface CallRow {
  fn: "authorize" | "callback";
}
const calls: CallRow[] = [];

/** 建 LoginPage：store signal 桩固定 anonymous（驱动 SSO effect），auth 服务可编程。 */
function makeLogin(opts: { callbackOk?: boolean } = {}): LoginPageComponent {
  calls.length = 0;
  TestBed.configureTestingModule({
    providers: [
      {
        provide: AuthStoreService,
        useValue: {
          state: () => ({ kind: "anonymous" }),
          setSession: vi.fn().mockResolvedValue(undefined),
        },
      },
      {
        provide: AuthService,
        useValue: {
          authSsoAuthorize: vi.fn(() => {
            calls.push({ fn: "authorize" });
            return of({ authorizeUrl: "http://localhost:5101/oauth/authorize" });
          }),
          authSsoCallback: vi.fn(() => {
            calls.push({ fn: "callback" });
            return of(opts.callbackOk === false ? {} : LOGIN_OK);
          }),
        },
      },
      { provide: Router, useValue: { navigateByUrl: vi.fn().mockResolvedValue(true) } },
    ],
  });
  const fixture = TestBed.createComponent(LoginPageComponent);
  fixture.detectChanges();
  return fixture.componentInstance;
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.history.replaceState({}, "", "/login");
});

describe("OAuth 回跳 backend 参数接收端（state 通过后才落地）", () => {
  it("backend=当前后端（nextjs 默认）→ 不改覆盖，照常换 token", async () => {
    sessionStorage.setItem("lab.sso.state", "s-1");
    window.history.replaceState({}, "", "/login?code=c-1&state=s-1&backend=nextjs");
    makeLogin();
    await vi.waitFor(
      () => {
        expect(calls.some((c) => c.fn === "callback")).toBe(true);
      },
      { timeout: 10_000 },
    );
    // 同值不写覆盖（无谓写入钉）
    expect(localStorage.getItem(OVERRIDE_KEY)).toBeNull();
  });

  it("backend=aspnetcore（≠当前）→ 落地覆盖 + 重走 authorize，不换旧 code 的 token", async () => {
    sessionStorage.setItem("lab.sso.state", "s-1");
    window.history.replaceState({}, "", "/login?code=c-1&state=s-1&backend=aspnetcore");
    makeLogin();
    await vi.waitFor(
      () => {
        expect(localStorage.getItem(OVERRIDE_KEY)).toBe("aspnetcore");
      },
      { timeout: 10_000 },
    );
    await vi.waitFor(() => {
      expect(calls.some((c) => c.fn === "authorize")).toBe(true);
    });
    // callback 未发（旧 code 只与旧后端 authorize 配对）
    expect(calls.some((c) => c.fn === "callback")).toBe(false);
  });

  it("无效 backend key → 忽略，照常换 token", async () => {
    sessionStorage.setItem("lab.sso.state", "s-1");
    window.history.replaceState(
      {},
      "",
      "/login?code=c-1&state=s-1&backend=no-such-backend",
    );
    makeLogin();
    await vi.waitFor(
      () => {
        expect(calls.some((c) => c.fn === "callback")).toBe(true);
      },
      { timeout: 10_000 },
    );
    expect(localStorage.getItem(OVERRIDE_KEY)).toBeNull();
  });

  it("state 校验失败 → backend 不落地（防伪造 URL 翻用户偏好）", async () => {
    sessionStorage.setItem("lab.sso.state", "s-1");
    window.history.replaceState({}, "", "/login?code=c-1&state=evil&backend=aspnetcore");
    makeLogin();
    // state 失败分支同步完成；等一拍确认没有任何请求发出
    await new Promise((r) => setTimeout(r, 50));
    expect(localStorage.getItem(OVERRIDE_KEY)).toBeNull();
    expect(calls.length).toBe(0);
  });
});
