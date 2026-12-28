// 内页波 R-B 字典维护/合同页词条 spec（2026-12-28，正典 lab-nextjs inner-dict/contracts，
// 镜像 lab-react / lab-vue R-B 同构测试意图）。
// 覆盖：dict./contracts. 目录 zh-CN 逐字断言（含 angular 本仓化两键：委托日期）+
// en 正典/占位符形状 + 六语键集对齐 + 确认弹窗双语挂载 setLocale 即时重译。
// 不挂功能 ID（i18n 面属横切 chrome，1.A⑯ 人裁先例同款）。
import { TestBed } from "@angular/core/testing";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { provideNoopAnimations } from "@angular/platform-browser/animations";
import { beforeEach, afterEach, describe, expect, it } from "vitest";

import { DEFAULT_LOCALE, setLocale } from "../../i18n";
import { CONTRACTS_MESSAGES } from "../../i18n/inner-contracts-messages";
import { DICT_MESSAGES } from "../../i18n/inner-dict-messages";
import { settle } from "../../../tests/helpers/ng-test";
import { CategoryDictConfirmDialogComponent } from "../features/dicts/category-dict-list";
import { ContractConfirmDialogComponent } from "../features/contracts/contracts-list";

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

describe("内页波 R-B 目录（dict）", () => {
  it("zh-CN 与 angular 既有字面量逐字一致（零本仓化）", () => {
    expect(DICT_MESSAGES["zh-CN"]["dict.models.title"]).toBe("型号维护");
    expect(DICT_MESSAGES["zh-CN"]["dict.specifications.title"]).toBe("规格维护");
    expect(DICT_MESSAGES["zh-CN"]["dict.grades.title"]).toBe("等级维护");
    expect(DICT_MESSAGES["zh-CN"]["dict.brands.title"]).toBe("牌号维护");
    expect(DICT_MESSAGES["zh-CN"]["dict.entity.models"]).toBe("型号");
    expect(DICT_MESSAGES["zh-CN"]["dict.dialog.create"]).toBe("新建{entity}");
    expect(DICT_MESSAGES["zh-CN"]["dict.objectsHeader"]).toBe("检测项目");
    expect(DICT_MESSAGES["zh-CN"]["dict.noObjects"]).toBe("暂无检测项目");
    expect(DICT_MESSAGES["zh-CN"]["dict.unlinked"]).toBe("未分类");
    expect(DICT_MESSAGES["zh-CN"]["dict.selectObject"]).toBe("请选择左侧检测项目");
    expect(DICT_MESSAGES["zh-CN"]["dict.selectObjectFirst"]).toBe("请先选择左侧检测项目");
    expect(DICT_MESSAGES["zh-CN"]["dict.noData"]).toBe("暂无数据");
    expect(DICT_MESSAGES["zh-CN"]["dict.dragToSort"]).toBe("拖拽行调整顺序");
    expect(DICT_MESSAGES["zh-CN"]["dict.sortSaveFailed"]).toBe("排序保存失败");
    expect(DICT_MESSAGES["zh-CN"]["dict.deleteTitle"]).toBe("删除确认");
    expect(DICT_MESSAGES["zh-CN"]["dict.deleteMessage"]).toBe("确定删除「{name}」？");
    expect(DICT_MESSAGES["zh-CN"]["dict.dragHandle"]).toBe("拖拽手柄");
    expect(DICT_MESSAGES["zh-CN"]["dict.code"]).toBe("编码");
    expect(DICT_MESSAGES["zh-CN"]["dict.name"]).toBe("名称");
    expect(DICT_MESSAGES["zh-CN"]["dict.remark"]).toBe("备注");
  });

  it("en 正典 + 占位符形状 + 六语键集对齐", () => {
    expect(DICT_MESSAGES.en["dict.models.title"]).toBe("Model Maintenance");
    expect(DICT_MESSAGES.en["dict.dialog.create"]).toBe("Create {entity}");
    expect(DICT_MESSAGES.en["dict.deleteMessage"]).toBe('Delete "{name}"?');
    expect(DICT_MESSAGES.en["dict.unlinked"]).toBe("Uncategorized");
    // 六语键集对齐：每语 dict 键数一致
    const keys = Object.keys(DICT_MESSAGES["zh-CN"]).sort();
    for (const locale of ["zh-TW", "en", "ja", "de", "es"] as const) {
      expect(Object.keys(DICT_MESSAGES[locale]).sort()).toEqual(keys);
    }
  });
});

describe("内页波 R-B 目录（contracts）", () => {
  it("zh-CN 与 angular 既有字面量逐字一致（委托日期两键 angular 本仓化）", () => {
    expect(CONTRACTS_MESSAGES["zh-CN"]["contracts.title"]).toBe("合同管理");
    expect(CONTRACTS_MESSAGES["zh-CN"]["contracts.subtitle"]).toBe(
      "M02.F01 合同 CRUD 与工程信息维护",
    );
    expect(CONTRACTS_MESSAGES["zh-CN"]["contracts.new"]).toBe("新建合同");
    expect(CONTRACTS_MESSAGES["zh-CN"]["contracts.editTitleWithCode"]).toBe(
      "编辑合同 {code}",
    );
    expect(CONTRACTS_MESSAGES["zh-CN"]["contracts.deleteConfirm"]).toBe(
      "确认删除合同 {code}？此操作不可撤销。",
    );
    expect(CONTRACTS_MESSAGES["zh-CN"]["contracts.listTitle"]).toBe(
      "合同列表（{total}）",
    );
    // 本仓化：angular 表头/表单标签是「委托日期」，react 正典是「签订日期」
    expect(CONTRACTS_MESSAGES["zh-CN"]["contracts.col.signedDate"]).toBe("委托日期");
    expect(CONTRACTS_MESSAGES["zh-CN"]["contracts.field.entrustedDate"]).toBe(
      "委托日期 (YYYY-MM-DD)",
    );
    expect(CONTRACTS_MESSAGES["zh-CN"]["contracts.field.code"]).toBe("合同编号 *");
    expect(CONTRACTS_MESSAGES["zh-CN"]["contracts.field.clientUnit"]).toBe("委托单位 *");
    expect(CONTRACTS_MESSAGES["zh-CN"]["contracts.field.witnessUnit"]).toBe("见证单位 *");
    expect(CONTRACTS_MESSAGES["zh-CN"]["contracts.status.active"]).toBe("在用");
    expect(CONTRACTS_MESSAGES["zh-CN"]["contracts.status.archived"]).toBe("已归档");
    expect(CONTRACTS_MESSAGES["zh-CN"]["contracts.noData"]).toBe("（无数据）");
    expect(CONTRACTS_MESSAGES["zh-CN"]["contracts.submitFailed"]).toBe(
      "提交失败：{message}",
    );
  });

  it("en 正典 + 占位符形状 + 六语键集对齐", () => {
    expect(CONTRACTS_MESSAGES.en["contracts.title"]).toBe("Contract Management");
    expect(CONTRACTS_MESSAGES.en["contracts.deleteConfirm"]).toBe(
      "Delete contract {code}? This action cannot be undone.",
    );
    expect(CONTRACTS_MESSAGES.en["contracts.listTitle"]).toBe("Contracts ({total})");
    const keys = Object.keys(CONTRACTS_MESSAGES["zh-CN"]).sort();
    for (const locale of ["zh-TW", "en", "ja", "de", "es"] as const) {
      expect(Object.keys(CONTRACTS_MESSAGES[locale]).sort()).toEqual(keys);
    }
  });
});

describe("确认弹窗双语挂载", () => {
  it("dict 删除确认弹窗：zh 默认 → setLocale(en) 即时重译", async () => {
    TestBed.configureTestingModule({
      providers: [
        provideNoopAnimations(),
        { provide: MAT_DIALOG_DATA, useValue: { name: "P2" } },
        {
          provide: MatDialogRef,
          useValue: {
            close: (): void => undefined,
          } as unknown as MatDialogRef<CategoryDictConfirmDialogComponent, boolean>,
        },
      ],
    });
    const fixture = TestBed.createComponent(CategoryDictConfirmDialogComponent);
    fixture.detectChanges();
    expect(document.querySelector("h2")?.textContent).toContain("删除确认");
    expect(document.body.textContent).toContain("确定删除「P2」？");
    setLocale("en");
    await settle(fixture);
    expect(document.querySelector("h2")?.textContent).toContain("Delete Confirmation");
    expect(document.body.textContent).toContain('Delete "P2"?');
  });

  it("合同删除确认弹窗：zh 默认 → setLocale(en) 即时重译", async () => {
    TestBed.configureTestingModule({
      providers: [
        provideNoopAnimations(),
        { provide: MAT_DIALOG_DATA, useValue: { code: "HT-2026-001" } },
        {
          provide: MatDialogRef,
          useValue: {
            close: (): void => undefined,
          } as unknown as MatDialogRef<ContractConfirmDialogComponent, boolean>,
        },
      ],
    });
    const fixture = TestBed.createComponent(ContractConfirmDialogComponent);
    fixture.detectChanges();
    expect(document.querySelector("h2")?.textContent).toContain("删除合同");
    expect(document.body.textContent).toContain("确认删除合同 HT-2026-001？");
    setLocale("en");
    await settle(fixture);
    expect(document.querySelector("h2")?.textContent).toContain("Delete Contract");
    expect(document.body.textContent).toContain(
      "Delete contract HT-2026-001? This action cannot be undone.",
    );
  });
});
