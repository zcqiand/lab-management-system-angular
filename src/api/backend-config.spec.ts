// 后端切换器七栈扩容测试（2026-12-07 人裁批，镜像 lab-react 3f3c9fe 判据同源；
// 同族镜像=saas-angular 9a7b71d）。入列判据=CT TARGETS 全契约管理后端 + prod
// 域名探活（2026-12-04 七 lab 域名全过，见 suite commit ffc1107 入列批）。
// pure functions，无 TestBed 依赖。
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  KNOWN_BACKENDS,
  knownBackendsFor,
  getPrintApiUrl,
  DEFAULT_BACKEND_KEY,
  getActiveBackend,
  SELECTABLE_BACKENDS,
} from "./backend-config";

const EXPECTED_MODES = [
  "nextjs",
  "aspnetcore",
  "springboot",
  "rails",
  "fastapi",
  "laravel",
  "go",
] as const;

describe("backend-config 七栈注册表（2026-12-07 扩容）", () => {
  it("dev 表恰为七栈，顺序与家族端口表一致", () => {
    expect(KNOWN_BACKENDS.map((b) => b.mode)).toEqual([...EXPECTED_MODES]);
  });

  it("dev 表端口 SSOT（multi-repo-family §6，5200 段 = lab）", () => {
    const ports = Object.fromEntries(
      KNOWN_BACKENDS.map((b) => [b.mode, new URL(b.baseUrl).port]),
    );
    expect(ports).toEqual({
      nextjs: "5201",
      aspnetcore: "5204",
      springboot: "5205",
      rails: "5206",
      fastapi: "5207",
      laravel: "5210",
      go: "5211",
    });
  });

  it("prod 表 = lab-<stack>.xiangru.uk 家族域名（knownBackendsFor(true)）", () => {
    const prod = knownBackendsFor(true);
    expect(prod.map((b) => b.mode)).toEqual([...EXPECTED_MODES]);
    for (const b of prod) {
      expect(b.baseUrl).toBe(`https://lab-${b.mode}.xiangru.uk`);
    }
  });

  it("knownBackendsFor(false) 回落 dev 表（isProd 纯函数选表）", () => {
    expect(knownBackendsFor(false).map((b) => b.baseUrl)).toEqual(
      KNOWN_BACKENDS.map((b) => b.baseUrl),
    );
    expect(knownBackendsFor(false)[0].baseUrl).toBe("http://localhost:5201");
  });

  it("不入列栈缺席：ktor/django/rules/print 不进注册表", () => {
    const modes = KNOWN_BACKENDS.map((b) => b.mode);
    for (const absent of ["ktor", "django", "rules", "print"]) {
      expect(modes).not.toContain(absent);
    }
  });

  it("print 独立服务面不被注册表吞（getPrintApiUrl 仍指 print :5215）", () => {
    expect(getPrintApiUrl()).toBe("http://localhost:5215");
  });
});

// 1.C-4 真默认 nextjs 归一（2026-12-09 人裁五裁之一①②；正典 saasp acb0443，
// 镜像 saas-angular be7be0c / lab-react 783520b / lab-vue 458ad4e 同批）。
describe("1.C-4 真默认 nextjs 归一", () => {
  beforeEach(() => {
    localStorage.clear();
  });
  afterEach(() => {
    localStorage.clear();
  });

  it("DEFAULT_BACKEND_KEY = nextjs（真默认）", () => {
    expect(DEFAULT_BACKEND_KEY).toBe("nextjs");
  });

  it("浏览器无覆盖 → getActiveBackend 归一真默认 nextjs（dev localhost:5201）", () => {
    const b = getActiveBackend();
    expect(b.mode).toBe("nextjs");
    expect(b.baseUrl).toBe("http://localhost:5201");
  });

  it("无效覆盖（legacy-nginx 等旧档）→ 归一 nextjs，不沿用脏值", () => {
    localStorage.setItem("lab.backend.override", "legacy-nginx");
    expect(getActiveBackend().mode).toBe("nextjs");
  });

  it("切换器候选恰七栈，无「env 默认」档（1.C-4 退役）", () => {
    expect(SELECTABLE_BACKENDS.map((b) => b.mode)).toEqual([...EXPECTED_MODES]);
  });
});
