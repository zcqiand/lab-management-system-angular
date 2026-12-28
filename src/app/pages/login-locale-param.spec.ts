// LoginPage SSO 回跳 locale 参数接收端 + authorize 发起端 locale 随行
// （2026-12-26 六语镜像波，正典 lab-nextjs login-page-locale-param.dom.test.tsx）。
// saas 登录页语言选择随 OAuth 回跳以 ?locale=<code> 带回；lab 在 state 校验通过后
// 落地 lab.locale（与 ?backend= 同款防伪造姿态：state 不通过不落地）。
// 注意：测试标题不带 M/F/I 字面（fnReporter 正则会误吸作 functional coverage）。
import { TestBed, type ComponentFixture } from "@angular/core/testing";
import { Router } from "@angular/router";
import { of } from "rxjs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LoginPageComponent } from "./login-page";
import { AuthStoreService } from "../../state/auth-store.service";
import { AuthService } from "../../api/endpoints/auth/auth.service";
import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY, setLocale } from "../../i18n";
import { interceptLocationHref } from "../../../tests/helpers/ng-test";

const LOGIN_OK = {
  token: "sso-jwt-1",
  refreshToken: "rt-1",
  user: { id: "u1", username: "admin" },
  tenants: [],
};

interface CallRow {
  fn: "authorize" | "callback";
}
const calls: CallRow[] = [];
const authorizeUrl = "http://saas:5101/login?client_id=lab&state=st-1";

let fixture: ComponentFixture<LoginPageComponent> | null = null;

function makeLogin(): ComponentFixture<LoginPageComponent> {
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
            return of({ authorizeUrl });
          }),
          authSsoCallback: vi.fn(() => {
            calls.push({ fn: "callback" });
            return of(LOGIN_OK);
          }),
        },
      },
      { provide: Router, useValue: { navigateByUrl: vi.fn().mockResolvedValue(true) } },
    ],
  });
  fixture = TestBed.createComponent(LoginPageComponent);
  fixture.detectChanges();
  return fixture;
}

beforeEach(() => {
  setLocale(DEFAULT_LOCALE);
  localStorage.clear();
  sessionStorage.clear();
  document.cookie = "lab_locale=; max-age=0; path=/";
  document.documentElement.lang = "zh-CN";
  window.history.replaceState({}, "", "/login");
});

afterEach(() => {
  fixture?.destroy();
  fixture = null;
  TestBed.resetTestingModule();
  setLocale(DEFAULT_LOCALE);
  localStorage.clear();
  sessionStorage.clear();
  document.cookie = "lab_locale=; max-age=0; path=/";
  document.documentElement.lang = "zh-CN";
  window.history.replaceState({}, "", "/login");
});

describe("LoginPage SSO locale 参数（六语随行 + 回跳接收）", () => {
  it("回跳 ?locale=en（state 匹配）→ 落地 lab.locale + html lang=en + URL 清参", async () => {
    sessionStorage.setItem("lab.sso.state", "st-1");
    window.history.replaceState({}, "", "/login?code=c-1&state=st-1&locale=en");
    makeLogin();
    await vi.waitFor(
      () => {
        expect(calls.some((c) => c.fn === "callback")).toBe(true);
      },
      { timeout: 10_000 },
    );
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("en");
    expect(document.documentElement.lang).toBe("en");
    await vi.waitFor(
      () => {
        expect(window.location.search).not.toContain("locale=");
      },
      { timeout: 10_000 },
    );
  });

  it("非法 locale 参数忽略，不写 localStorage", async () => {
    sessionStorage.setItem("lab.sso.state", "st-1");
    window.history.replaceState({}, "", "/login?code=c-1&state=st-1&locale=bogus");
    makeLogin();
    await vi.waitFor(
      () => {
        expect(calls.some((c) => c.fn === "callback")).toBe(true);
      },
      { timeout: 10_000 },
    );
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBeNull();
  });

  it("state 不匹配时 ?locale= 不落地（防伪造 URL 翻语言偏好）", async () => {
    sessionStorage.setItem("lab.sso.state", "st-real");
    window.history.replaceState({}, "", "/login?code=c-1&state=st-fake&locale=en");
    makeLogin();
    await new Promise((r) => setTimeout(r, 50));
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBeNull();
    expect(calls.length).toBe(0);
    expect(
      document.querySelector('[data-testid="login-status"]')?.textContent ?? "",
    ).toContain("state 校验失败");
  });

  it("非默认语言发起 authorize → 跳转 URL 带 ?locale=ja 并保留原参数", async () => {
    setLocale("ja");
    const loc = interceptLocationHref();
    try {
      makeLogin();
      await vi.waitFor(() => {
        const url = new URL(loc.assigned());
        expect(url.searchParams.get("locale")).toBe("ja");
        expect(url.searchParams.get("client_id")).toBe("lab");
        expect(url.searchParams.get("state")).toBe("st-1");
      });
    } finally {
      loc.restore();
    }
  });

  it("默认 zh-CN 发起 authorize → 跳转 URL 不带 locale 键", async () => {
    const loc = interceptLocationHref();
    try {
      makeLogin();
      await vi.waitFor(() => {
        expect(loc.assigned()).toBe(authorizeUrl);
      });
    } finally {
      loc.restore();
    }
  });
});
