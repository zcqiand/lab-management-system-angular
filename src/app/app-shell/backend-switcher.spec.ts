// 1.C-4 切换器登录页收口（2026-12-09 人裁五裁之一③④⑤；正典 saasp acb0443，
// 镜像 saas-angular be7be0c / lab-react 783520b / lab-vue 458ad4e 同批）：
//   - 挂载面：AppShell 内页挂载撤，登录页补挂（fs 断言，源文件为真源）
//   - 触发按钮：未选择时显示真默认 nextjs（getActiveBackend 归一语义）
//   - variant="plain"：登录页浅底配色（sidebar 白字在浅卡上不可读）
//   - 菜单加宽 panelClass（mat-menu overlay 面板组件样式够不到，全局 styles.css 承载）
// dev 诊断组件不挂功能 ID（登录页 BackendBadge 前例）。
import { TestBed, type ComponentFixture } from "@angular/core/testing";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { BackendSwitcher } from "./backend-switcher";

let fixture: ComponentFixture<BackendSwitcher>;

function trigger(): HTMLElement {
  const el = document.querySelector('[data-testid="backend-switcher-trigger"]');
  expect(el).toBeTruthy();
  return el as HTMLElement;
}

beforeEach(() => {
  localStorage.clear();
  TestBed.configureTestingModule({});
  fixture = TestBed.createComponent(BackendSwitcher);
});
afterEach(() => {
  localStorage.clear();
});

describe("1.C-4 切换器登录页收口", () => {
  it("挂载面：AppShell 内页无切换器，登录页有（只放登录界面）", () => {
    const read = (p: string): string => readFileSync(resolve(process.cwd(), p), "utf8");
    expect(read("src/app/app-shell/app-shell.html")).not.toContain(
      "app-backend-switcher",
    );
    expect(read("src/app/app-shell/app-shell.ts")).not.toContain("BackendSwitcher");
    expect(read("src/app/pages/login-page.html")).toContain("app-backend-switcher");
    expect(read("src/app/pages/login-page.ts")).toContain("BackendSwitcher");
  });

  it("未选择时触发按钮显示真默认 nextjs", () => {
    fixture.detectChanges();
    expect(trigger().textContent).toContain("nextjs");
  });

  it("variant=plain → 浅底配色（trigger-plain），默认 sidebar 不带", () => {
    fixture.componentRef.setInput("variant", "plain");
    fixture.detectChanges();
    expect(trigger().classList.contains("trigger-plain")).toBe(true);
    // 同 TestBed 再建一例（未 setInput）= 默认 sidebar 形状
    const sidebar = TestBed.createComponent(BackendSwitcher);
    sidebar.detectChanges();
    const el = sidebar.nativeElement as HTMLElement;
    expect(
      el
        .querySelector('[data-testid="backend-switcher-trigger"]')
        ?.classList.contains("trigger-plain"),
    ).toBe(false);
  });

  it("菜单加宽 panelClass 与全局样式在位（overlay 面板须全局承载）", () => {
    const comp = readFileSync(
      resolve(process.cwd(), "src/app/app-shell/backend-switcher.ts"),
      "utf8",
    );
    expect(comp).toContain("backend-menu-panel");
    const styles = readFileSync(resolve(process.cwd(), "src/styles.css"), "utf8");
    expect(styles).toContain(".backend-menu-panel");
  });
});
