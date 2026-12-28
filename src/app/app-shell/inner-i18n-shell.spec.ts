// 内页波 R-A 壳层/共享词条 spec（2026-12-28，正典 lab-nextjs inner-shell/common，
// 镜像 lab-react / lab-vue R-A 同构测试意图）。
// 覆盖：目录 zh-CN/en 断言（含占位符完整性）+ PageLoading/TenantSwitcher/
// SidebarNav 三组件双语挂载 + setLocale 即时重译。
// 不挂功能 ID（i18n 面属横切 chrome，1.A⑯ 人裁先例同款）。
import { TestBed, type ComponentFixture } from "@angular/core/testing";
import { provideNoopAnimations } from "@angular/platform-browser/animations";
import { provideRouter } from "@angular/router";
import { beforeEach, afterEach, describe, expect, it } from "vitest";

import { DEFAULT_LOCALE, setLocale } from "../../i18n";
import { COMMON_MESSAGES } from "../../i18n/inner-common-messages";
import { SHELL_MESSAGES } from "../../i18n/inner-shell-messages";
import { AuthStoreService } from "../../state/auth-store.service";
import { settle } from "../../../tests/helpers/ng-test";
import { PageLoadingComponent } from "../ui/page-loading.component";
import { SidebarNavComponent, type MenuNode } from "./sidebar-nav";
import { TenantSwitcher } from "./tenant-switcher";

beforeEach(() => {
  setLocale(DEFAULT_LOCALE);
  localStorage.clear();
  document.documentElement.lang = "zh-CN";
});

afterEach(() => {
  TestBed.resetTestingModule();
  setLocale(DEFAULT_LOCALE);
  localStorage.clear();
  document.documentElement.lang = "zh-CN";
});

describe("内页波 R-A 目录（common/shell）", () => {
  it("zh-CN 与 angular 既有字面量逐字一致（登出=react 正典同文，无本仓化）", () => {
    expect(SHELL_MESSAGES["zh-CN"]["shell.logout"]).toBe("登出");
    expect(SHELL_MESSAGES["zh-CN"]["shell.menuLoading"]).toBe("菜单加载中…");
    expect(SHELL_MESSAGES["zh-CN"]["shell.menuLoadError.title"]).toBe("菜单加载失败");
    expect(SHELL_MESSAGES["zh-CN"]["sidebar.mainNav"]).toBe("主导航");
    expect(SHELL_MESSAGES["zh-CN"]["sidebar.noMenus"]).toBe("（无菜单）");
    expect(SHELL_MESSAGES["zh-CN"]["tenant.select"]).toBe("选择租户");
    expect(SHELL_MESSAGES["zh-CN"]["tenant.switch"]).toBe("切换租户");
    expect(COMMON_MESSAGES["zh-CN"]["common.loading"]).toBe("加载中…");
  });

  it("en 正典 + 占位符键形状（groupTitle/expandGroup 带 {name}/{count}）", () => {
    expect(SHELL_MESSAGES.en["shell.logout"]).toBe("Sign out");
    expect(SHELL_MESSAGES.en["tenant.select"]).toBe("Select tenant");
    expect(SHELL_MESSAGES.en["sidebar.noMenus"]).toBe("(No menus)");
    expect(SHELL_MESSAGES.en["sidebar.groupTitle"]).toBe("{name} · {count} items");
    expect(SHELL_MESSAGES.en["sidebar.expandGroup"]).toBe('Expand "{name}"');
    expect(COMMON_MESSAGES.en["common.loading"]).toBe("Loading…");
    // 六语键集对齐：每语 shell 键数一致
    const keys = Object.keys(SHELL_MESSAGES["zh-CN"]).sort();
    for (const locale of ["zh-TW", "en", "ja", "de", "es"] as const) {
      expect(Object.keys(SHELL_MESSAGES[locale]).sort()).toEqual(keys);
    }
  });
});

describe("PageLoading 双语挂载", () => {
  it("zh 默认 加载中… → setLocale(en) 即时重译 Loading…", async () => {
    TestBed.configureTestingModule({ providers: [provideNoopAnimations()] });
    const fixture = TestBed.createComponent(PageLoadingComponent);
    fixture.detectChanges();
    expect(document.querySelector('[data-testid="page-loading"]')?.textContent).toContain(
      "加载中…",
    );
    setLocale("en");
    await settle(fixture);
    expect(document.querySelector('[data-testid="page-loading"]')?.textContent).toContain(
      "Loading…",
    );
  });
});

describe("TenantSwitcher 双语挂载", () => {
  it("zh 默认 选择租户 → en 即时重译 Select tenant", async () => {
    TestBed.configureTestingModule({
      providers: [
        provideNoopAnimations(),
        {
          provide: AuthStoreService,
          useValue: {
            currentTenant: () => null,
            sessionTenantsList: () => [],
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(TenantSwitcher);
    fixture.detectChanges();
    const trigger = document.querySelector(
      '[data-testid="tenant-switcher"]',
    ) as HTMLElement | null;
    expect(trigger?.textContent).toContain("选择租户");
    setLocale("en");
    await settle(fixture);
    expect(
      (document.querySelector('[data-testid="tenant-switcher"]') as HTMLElement)
        ?.textContent,
    ).toContain("Select tenant");
  });
});

describe("SidebarNav 双语挂载", () => {
  function makeNav(menus: MenuNode[]): ComponentFixture<SidebarNavComponent> {
    TestBed.configureTestingModule({
      providers: [provideNoopAnimations(), provideRouter([])],
    });
    const fixture = TestBed.createComponent(SidebarNavComponent);
    fixture.componentRef.setInput("menus", menus);
    fixture.componentRef.setInput("appCode", "lab");
    fixture.detectChanges();
    return fixture;
  }

  it("空树：（无菜单） + aria 主导航 → en (No menus)/Main navigation", async () => {
    const fixture = makeNav([]);
    const aside = document.querySelector('[data-testid="sidebar-nav"]');
    expect(aside?.getAttribute("aria-label")).toBe("主导航");
    expect(document.body.textContent).toContain("（无菜单）");
    setLocale("en");
    await settle(fixture);
    expect(aside?.getAttribute("aria-label")).toBe("Main navigation");
    expect(document.body.textContent).toContain("(No menus)");
  });

  it('分组头折叠 title 用目录占位（收起「{name}」→ Collapse "{name}"）', async () => {
    const group: MenuNode = {
      id: "g1",
      appId: "lab",
      code: "g1",
      name: "报告",
      type: "group",
      sortOrder: 1,
      children: [
        {
          id: "p1",
          appId: "lab",
          code: "p1",
          name: "报告审核",
          type: "page",
          sortOrder: 1,
          children: [],
        },
      ],
    };
    const fixture = makeNav([group]);
    const btn = document.querySelector(
      '[data-testid="sidebar-group-toggle-g1"]',
    ) as HTMLButtonElement | null;
    expect(btn?.getAttribute("title")).toBe("收起「报告」");
    setLocale("en");
    await settle(fixture);
    expect(btn?.getAttribute("title")).toBe('Collapse "报告"');
  });
});
