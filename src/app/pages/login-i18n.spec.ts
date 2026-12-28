// LoginPage 六语切换（2026-12-26 镜像波，正典 lab-nextjs login-page-i18n.dom.test.tsx）。
// 切换器面不挂功能 ID（1.A⑯/1.B㉒ 人裁先例：dev 诊断工具）。
// TestBed 行为钉：AuthStoreService signal 桩（anonymous 触发 SSO effect）+ AuthService
// authorize 挂起桩（页面停留在「正在跳」状态，便于断言状态文案随语言切换）。
import { TestBed, type ComponentFixture } from "@angular/core/testing";
import { Router } from "@angular/router";
import { Observable, of } from "rxjs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { waitFor } from "@testing-library/dom";
import { LoginPageComponent } from "./login-page";
import { AuthStoreService } from "../../state/auth-store.service";
import { AuthService } from "../../api/endpoints/auth/auth.service";
import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY, setLocale } from "../../i18n";
import { settle } from "../../../tests/helpers/ng-test";

let fixture: ComponentFixture<LoginPageComponent> | null = null;

function makeLogin(): ComponentFixture<LoginPageComponent> {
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
          // 挂起 authorize：页面停留在「正在跳」状态
          authSsoAuthorize: vi.fn(() => new Observable(() => {})),
          authSsoCallback: vi.fn(() => of({})),
        },
      },
      { provide: Router, useValue: { navigateByUrl: vi.fn().mockResolvedValue(true) } },
    ],
  });
  fixture = TestBed.createComponent(LoginPageComponent);
  fixture.detectChanges();
  return fixture;
}

function languageTrigger(): HTMLElement {
  const root = document.querySelector('[data-testid="language-switcher"]');
  expect(root).toBeTruthy();
  const trigger = root!.querySelector("button");
  expect(trigger).toBeTruthy();
  return trigger as HTMLElement;
}

async function pickLanguage(code: string): Promise<void> {
  languageTrigger().click();
  await settle(fixture!);
  await waitFor(() => expect(document.querySelector(".mat-mdc-menu-panel")).toBeTruthy());
  const item = document.querySelector(
    `[data-testid="language-option-${code}"]`,
  ) as HTMLElement | null;
  expect(item).toBeTruthy();
  item!.click();
  await settle(fixture!);
  // 等菜单关闭（overlay 面板 detach）再进入下一次点击，避免残留面板干扰
  await waitFor(() =>
    expect(languageTrigger().getAttribute("aria-expanded")).not.toBe("true"),
  );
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
  // 隔离：恢复默认语言并清空持久化，避免跨 spec 文件污染（angular isolate 关闭，
  // 同一环境串跑；残留 cookie 会污染后续渲染断言）。
  fixture?.destroy();
  fixture = null;
  TestBed.resetTestingModule();
  document.querySelectorAll(".cdk-overlay-container").forEach((el) => el.remove());
  setLocale(DEFAULT_LOCALE);
  localStorage.clear();
  sessionStorage.clear();
  document.cookie = "lab_locale=; max-age=0; path=/";
  document.documentElement.lang = "zh-CN";
  window.history.replaceState({}, "", "/login");
});

describe("LoginPage 六语切换器", () => {
  it("默认 zh-CN：中文标题/状态文案 + 切换器显示简体中文", async () => {
    makeLogin();
    await waitFor(() =>
      expect(
        document.querySelector('[data-testid="login-status"]')?.textContent ?? "",
      ).toContain("未登录，正在跳 SaaS 多租户多应用身份平台（backend=nextjs）…"),
    );
    expect(document.body.textContent).toContain("建筑工程实验室管理系统");
    expect(document.body.textContent).toContain("SSO 登录（OAuth 2.0 授权码模式）");
    expect(languageTrigger().textContent).toContain("简体中文");
  });

  it("切到 English：标题/状态/后端切换器同步英文，localStorage 持久化 + html lang=en", async () => {
    makeLogin();
    await waitFor(() =>
      expect(
        document.querySelector('[data-testid="login-status"]')?.textContent ?? "",
      ).toContain("未登录"),
    );
    await pickLanguage("en");
    expect(document.body.textContent).toContain("Construction Lab Management System");
    expect(document.body.textContent).toContain(
      "SSO sign-in (OAuth 2.0 authorization code flow)",
    );
    expect(
      document.querySelector('[data-testid="login-status"]')?.textContent ?? "",
    ).toContain(
      "Not signed in, redirecting to SaaS multi-tenant multi-app identity platform (backend=nextjs)...",
    );
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("en");
    expect(document.cookie).toContain("lab_locale=en");
    expect(document.documentElement.lang).toBe("en");
    expect(languageTrigger().textContent).toContain("English");
  });

  it("切到 Deutsch：标题与带参数状态文案同步翻译", async () => {
    makeLogin();
    await waitFor(() =>
      expect(
        document.querySelector('[data-testid="login-status"]')?.textContent ?? "",
      ).toContain("未登录"),
    );
    await pickLanguage("de");
    expect(document.body.textContent).toContain("Bauingenieur-Laborverwaltungssystem");
    expect(
      document.querySelector('[data-testid="login-status"]')?.textContent ?? "",
    ).toContain(
      "Nicht angemeldet, Weiterleitung zur SaaS-Plattform für mehrere Mandanten und Apps (backend=nextjs)...",
    );
  });

  it("其余三语标题均可渲染（zh-TW / ja / es）", async () => {
    makeLogin();
    await waitFor(() =>
      expect(
        document.querySelector('[data-testid="login-status"]')?.textContent ?? "",
      ).toContain("未登录"),
    );
    const expected: Record<string, { title: string; name: string }> = {
      "zh-TW": { title: "建築工程實驗室管理系統", name: "繁體中文" },
      ja: { title: "建築工学実験室管理システム", name: "日本語" },
      es: {
        title: "Sistema de gestión de laboratorio de ingeniería civil",
        name: "Español",
      },
    };
    for (const [code, { title, name }] of Object.entries(expected)) {
      await pickLanguage(code);
      expect(document.body.textContent).toContain(title);
      expect(languageTrigger().textContent).toContain(name);
    }
  });

  it("切到 English 后后端切换器菜单标题同步翻译", async () => {
    makeLogin();
    await waitFor(() =>
      expect(
        document.querySelector('[data-testid="login-status"]')?.textContent ?? "",
      ).toContain("未登录"),
    );
    await pickLanguage("en");
    const trigger = document.querySelector(
      '[data-testid="backend-switcher-trigger"]',
    ) as HTMLElement | null;
    expect(trigger).toBeTruthy();
    expect(trigger!.getAttribute("title") ?? "").toContain("Current backend:");
    trigger!.click();
    await settle(fixture!);
    await waitFor(() => {
      expect(document.querySelector(".mat-mdc-menu-panel")).toBeTruthy();
    });
    expect(document.body.textContent).toContain("Backend (switch at runtime)");
  });

  it("切到 English 后语言菜单标题翻译 + 当前项 aria-current 标记", async () => {
    makeLogin();
    await waitFor(() =>
      expect(
        document.querySelector('[data-testid="login-status"]')?.textContent ?? "",
      ).toContain("未登录"),
    );
    await pickLanguage("en");
    languageTrigger().click();
    await settle(fixture!);
    await waitFor(() =>
      expect(document.querySelector(".mat-mdc-menu-panel")).toBeTruthy(),
    );
    const panel = document.querySelector(".mat-mdc-menu-panel") as HTMLElement;
    expect(panel.querySelector(".menu-label")?.textContent ?? "").toContain("Language");
    expect(
      panel
        .querySelector('[data-testid="language-option-en"]')
        ?.getAttribute("aria-current"),
    ).toBe("true");
    expect(
      panel
        .querySelector('[data-testid="language-option-zh-CN"]')
        ?.getAttribute("aria-current"),
    ).toBeNull();
  });

  it("localStorage 预存 lab.locale=ja → 首渲染恢复日语", async () => {
    localStorage.setItem(LOCALE_STORAGE_KEY, "ja");
    makeLogin();
    expect(document.body.textContent).toContain("建築工学実験室管理システム");
    expect(document.documentElement.lang).toBe("ja");
  });

  it("state 校验失败的错误状态也随语言切换（预存 en）", async () => {
    localStorage.setItem(LOCALE_STORAGE_KEY, "en");
    sessionStorage.setItem("lab.sso.state", "st-real");
    window.history.replaceState({}, "", "/login?code=cd-1&state=st-fake");
    makeLogin();
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain(
        "State verification failed (session may have expired or been tampered with). Please sign in again.",
      ),
    );
  });
});
