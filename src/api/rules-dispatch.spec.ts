// rules-dispatch 前缀判定（REQ-2026-044 批② Task 14，镜像 react 仓同款测试）——
// M06 全域收敛 rules 后，inspection 字典面（specialties/objects/links）也要走
// rules 直连。标题带 M06 字面（fnReporter 吸收为 trace 覆盖）。
import { describe, expect, it } from "vitest";

import { isRulesDomain } from "./rules-dispatch";

describe("rules-dispatch M06.F01.I01 专项列表走 rules", () => {
  it("GET /api/inspection/specialties 命中 rules 域", () => {
    expect(isRulesDomain("/api/inspection/specialties")).toBe(true);
    expect(isRulesDomain("/api/inspection/specialties/SP-001")).toBe(true);
    expect(isRulesDomain("/api/inspection/specialties?page=1")).toBe(true);
  });
});

describe("rules-dispatch M06.F02.I01 检测项目走 rules", () => {
  it("GET /api/inspection/objects 命中 rules 域", () => {
    expect(isRulesDomain("/api/inspection/objects")).toBe(true);
    expect(isRulesDomain("/api/inspection/objects/OBJ-001")).toBe(true);
  });
});

describe("rules-dispatch M06.F01.I05 项目↔标准 link 走 rules", () => {
  it("GET /api/inspection/links/object-standard 命中 rules 域", () => {
    expect(isRulesDomain("/api/inspection/links/object-standard")).toBe(true);
  });
  it("GET /api/inspection/links/object-parameter 命中 rules 域", () => {
    expect(isRulesDomain("/api/inspection/links/object-parameter")).toBe(true);
  });
  it("GET /api/inspection/links/specialty-object 命中 rules 域", () => {
    expect(isRulesDomain("/api/inspection/links/specialty-object")).toBe(true);
  });
});

describe("rules-dispatch 非摘面域不误命中", () => {
  it("B3 流程域路径不走 rules（ADR-0061 裁量②）", () => {
    expect(isRulesDomain("/api/contracts")).toBe(false);
    expect(isRulesDomain("/api/receipts")).toBe(false);
    expect(isRulesDomain("/api/samples")).toBe(false);
    expect(isRulesDomain("/api/test-records")).toBe(false);
    expect(isRulesDomain("/api/summary")).toBe(false);
  });
  it("相邻路由前缀粘连防护", () => {
    expect(isRulesDomain("/api/inspection-anything")).toBe(false);
  });
});
