// ReceiptsList 页面锚位守卫（REQ-2026-043 锚位重排，镜像 vue
// tests/features/receipts/receiptsListAnchors.dom.test.ts 同款，源码级断言）。
//
// 背景：接样页四锚原为错位挂法（新建→I02 详情 / 编辑→无锚 / 删除→I03 创建 /
// 提交→I04 更新），重排为语义对齐：新建=I03（创建接口）、编辑=I04（更新接口）、
// 删除=I05（删除接口）、过滤器=I11（接样三态过滤器新树行）。提交按钮不挂 ID
// （act 端点 I08 页面级消费，nextjs/react/vue FlowStagePage 同形不挂 data-fn）。
// 表单弹窗「保存」按钮同步退役 data-fn（客户端提交面=I03 创建/I04 更新已由
// 新建/编辑锚承载，保存按钮是表单工程设施）。
//
// DOM 渲染面由 receipts-list.spec.ts 分层覆盖，此处只锁源码锚位形状。
//
// 注意 I02（详情接口）不挂本页：真消费面=ReceiptDetail（M03.F09.I01 shared-with
// M03.F01.I02）；I06（流程历史接口）由详情页流程历史区块消费。
import { describe, expect } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fnTest } from "../../../../tests/fn";

const here = dirname(fileURLToPath(import.meta.url));
const src = () => readFileSync(resolve(here, "receipts-list.ts"), "utf8");

describe("ReceiptsList 页面锚位（REQ-2026-043 重排）", () => {
  fnTest(["M03.F01.I03"], "toolbar 新建接样挂 I03（创建接口），旧 I02 假锚退役", () => {
    const s = src();
    // 2026-12-28 内页波 R-D1：按钮文案改走六语目录，守卫 regex 代理从 zh 字面量
    // 迁到目录键调用（vue R-D1 同款，勿挂 skip）
    expect(s).toMatch(/data-fn="M03\.F01\.I03"[\s\S]{0,300}receipts\.new/);
    expect(s).not.toMatch(/data-fn="M03\.F01\.I02"/);
  });

  fnTest(
    ["M03.F01.I04", "M03.F01.I05"],
    "行操作 编辑挂 I04（更新接口）/ 删除挂 I05（删除接口）",
    () => {
      const s = src();
      expect(s).toMatch(/data-fn="M03\.F01\.I04"[\s\S]{0,300}common\.edit/);
      expect(s).toMatch(/data-fn="M03\.F01\.I05"[\s\S]{0,300}common\.delete/);
    },
  );

  fnTest(["M03.F01.I11"], "三态过滤器挂 I11（新树行），越界锚不回流", () => {
    const s = src();
    expect(s).toMatch(/data-fn="M03\.F01\.I11"/);
    expect(s).toMatch(/@entry M03\.F01\.I11/);
    expect(s).not.toMatch(/M03\.F03\.I15/);
    expect(s).not.toMatch(/M03\.F01\.I06/);
  });

  fnTest(
    ["M03.F01.I01"],
    "提交按钮不挂页面锚（act 端点 I08 页面级消费，peers 同形）；列表行锚 I01 保持",
    () => {
      const s = src();
      // 提交按钮 (click)=submitReceipt 附近不再有 data-fn（旧 I04 假锚退役）
      expect(s).toMatch(/\(click\)="submitReceipt\(r\.id\)"/);
      expect(s).not.toMatch(/data-fn="M03\.F01\.I04"[\s\S]{0,120}submitReceipt/);
      // 列表行 data-fn=I01 仍在
      expect(s).toMatch(/data-fn="M03\.F01\.I01"/);
    },
  );
});
