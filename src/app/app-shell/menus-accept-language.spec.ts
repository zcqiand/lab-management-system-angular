// 菜单 i18n B 案镜像波（2026-12-29，正典=lab-nextjs menus route Accept-Language
// 选键，react ca133dd / vue 5a3caf2 同批）：AppShell menus 查询按当前 locale
// 透传 Accept-Language——非 default locale 带 `<locale>`，默认 zh-CN 不带头
// （请求形状不变，与 withLocaleParam 非默认才带同口径）。
// 不挂功能 ID（i18n 面属横切 chrome，1.A⑯ 人裁先例同款）。
// 测试形状指纹（首版实付）：settle 必须在 flush 之后——query pending 且
// HttpTestingController 请求未 flush 时 whenStable 永不稳定的 30s 假死；
// afterEach verify 须 try/finally 保 resetTestingModule 必跑，否则 hook 抛出
// 跳过 reset、下一例 configure 撞「already instantiated」连锁。
import { TestBed, type ComponentFixture } from "@angular/core/testing";
import { provideHttpClient } from "@angular/common/http";
import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing";
import { provideZonelessChangeDetection } from "@angular/core";
import { provideNoopAnimations } from "@angular/platform-browser/animations";
import { provideRouter } from "@angular/router";
import { provideTanStackQuery, QueryClient } from "@tanstack/angular-query";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { DEFAULT_LOCALE, setLocale } from "../../i18n";
import { AuthStoreService } from "../../state/auth-store.service";
import { settle } from "../../../tests/helpers/ng-test";
import { AppShell } from "./app-shell";

beforeEach(() => {
  setLocale(DEFAULT_LOCALE);
  localStorage.clear();
});

afterEach(() => {
  try {
    TestBed.inject(HttpTestingController).verify();
  } finally {
    TestBed.resetTestingModule();
    setLocale(DEFAULT_LOCALE);
    localStorage.clear();
  }
});

async function mountShell(): Promise<ComponentFixture<AppShell>> {
  await TestBed.configureTestingModule({
    imports: [AppShell],
    providers: [
      provideZonelessChangeDetection(),
      provideNoopAnimations(),
      provideHttpClient(),
      provideHttpClientTesting(),
      provideRouter([]),
      provideTanStackQuery(() => new QueryClient()),
    ],
  }).compileComponents();
  const store = TestBed.inject(AuthStoreService);
  await store.setSession({
    accessToken: "tok-1",
    refreshToken: "r-1",
    user: { id: "u1", username: "alice", displayName: "" },
  });
  const fixture = TestBed.createComponent(AppShell);
  // 首个 CD 触发 menus 查询 effect 发出请求（AppShell 挂载唯一请求面：
  // TenantSwitcher 仅切换时发请求）；此刻不 settle——flush 前当Stable 不稳定。
  fixture.detectChanges();
  return fixture;
}

describe("菜单 i18n B 案镜像波：Accept-Language 透传", () => {
  it("en locale：menus 请求携带 Accept-Language: en（后端选 en 孪生树）", async () => {
    setLocale("en");
    const fixture = await mountShell();
    const http = TestBed.inject(HttpTestingController);
    const req = http.expectOne("/api/auth/menus");
    expect(req.request.headers.get("Accept-Language")).toBe("en");
    req.flush([]);
    await settle(fixture);
  });

  it("默认 zh-CN：不带 Accept-Language 头（请求形状不变，默认无头全兼容）", async () => {
    const fixture = await mountShell();
    const http = TestBed.inject(HttpTestingController);
    const req = http.expectOne("/api/auth/menus");
    expect(req.request.headers.get("Accept-Language")).toBeNull();
    req.flush([]);
    await settle(fixture);
  });
});
