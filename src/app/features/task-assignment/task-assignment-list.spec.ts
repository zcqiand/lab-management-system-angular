// M03.F02 任务分配 DOM 测试（REQ-2026-031 L-T3②，移植自
// lab-management-system-react/tests/features/task-assignment/taskAssignmentList.dom.test.tsx，
// 真链路语义 1:1）。react 弹窗 → MatDialog。
//
// 数据源：lab_dev.sample_receipts，列表按 flowStatus=task_assignment 过滤。
// M03.F02.I01 双锚点（队列页渲染 + 安排按钮开弹窗，react 同款两 fnTest 同 ID）。
// M03.F02.I03 任务取消（REQ-2026-043 镜像批回活）：TEST 行真链路承载，
// 写路径 PUT /api/receipts/{id}/task assigneeName='' 清空分配。
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Router } from "@angular/router";
import { fireEvent, screen, waitFor } from "@testing-library/dom";
import { afterEach, beforeEach, describe, expect, vi } from "vitest";
import { firstValueFrom } from "rxjs";

import { fnTest } from "../../../../tests/fn";
import {
  TestHostComponent,
  realChainProviders,
  settle,
} from "../../../../tests/helpers/ng-test";
import {
  installRealChain,
  renderedCommissionCodes,
  seedCommissionCodes,
} from "../../../../tests/helpers/real-chain";
import { ReceiptsService } from "../../../api/endpoints/receipts/receipts.service";
import { compactParams } from "../../../api/params";
import { TaskAssignmentListComponent } from "./task-assignment-list";

// react 同款放宽（45s 档）：真链路多 RTT，fnTest 无 options 通道 → 文件级 setConfig。
vi.setConfig({ testTimeout: 90_000 });

let fixture: ComponentFixture<TestHostComponent>;
let receipts: ReceiptsService;
/** 写路径隔离：TEST 行按精确 id 回收（POST 由服务端生成 id，客户端持有） */
let createdId: string | null = null;

/** 挂路由宿主并显式导航到 /task-assignment（TestBed 初始导航不确定）。 */
async function renderPage(): Promise<ComponentFixture<TestHostComponent>> {
  window.history.replaceState({}, "", "/task-assignment");
  fixture = TestBed.createComponent(TestHostComponent);
  await TestBed.inject(Router).navigateByUrl("/task-assignment");
  await settle(fixture);
  return fixture;
}

beforeEach(async () => {
  localStorage.clear();
  installRealChain();
  TestBed.configureTestingModule({
    imports: [TestHostComponent],
    providers: realChainProviders([
      { path: "task-assignment", component: TaskAssignmentListComponent },
    ]),
  });
  receipts = TestBed.inject(ReceiptsService);
  // 清扫上次异常中断残留的 TEST 行（幂等隔离；正常路径 afterEach 已删）
  const stale = await firstValueFrom(
    receipts.receiptsListReceipts(
      compactParams({ keyword: "WS-TEST-T9", page: 1, pageSize: 100 }),
    ),
  );
  for (const row of stale.items) {
    await firstValueFrom(receipts.receiptsDeleteReceipt(row.id));
  }
  window.history.replaceState({}, "", "/task-assignment");
}, 45_000);

afterEach(async () => {
  if (createdId) {
    await firstValueFrom(receipts.receiptsDeleteReceipt(createdId)).catch(() => {});
    createdId = null;
  }
}, 30_000);

describe("M03.F02 任务分配", () => {
  fnTest(
    ["M03.F02.I01"],
    "任务分配：渲染标题 + 列表行（真库 task_assignment 种子数据穿透）",
    async () => {
      await renderPage();
      // B6 加载态：整页 PageLoading 门控后，标题随数据一起出现 → waitFor 断言
      await waitFor(() => {
        fixture.detectChanges();
        expect(screen.getByText("任务分配")).toBeTruthy();
        expect(screen.getAllByRole("row").length).toBeGreaterThan(1);
      });
      // 种子锚：渲染出的委托书编号非空且 ⊆ shared 种子的 task_assignment 编号集
      const allowed = seedCommissionCodes("task_assignment");
      const rendered = renderedCommissionCodes();
      expect(rendered.length).toBeGreaterThan(0);
      for (const code of rendered) expect(allowed.has(code)).toBe(true);
    },
  );

  fnTest(["M03.F02.I01"], "任务分配：安排按钮开弹窗", async () => {
    await renderPage();
    await waitFor(() => {
      fixture.detectChanges();
      expect(screen.getAllByRole("row").length).toBeGreaterThan(1);
    });
    await waitFor(
      () => {
        fixture.detectChanges();
        const btns = screen.queryAllByRole("button", { name: "安排" });
        expect(btns.length).toBeGreaterThan(0);
      },
      { timeout: 30_000 },
    );
    fireEvent.click(screen.queryAllByRole("button", { name: "安排" })[0]!);
    await waitFor(() => {
      // 弹窗标题包含 commissionCode，无法预知，用 contains 检测前缀
      expect(screen.getByRole("heading", { name: /任务安排 —/ })).toBeTruthy();
    });
  });

  // M03.F02.I03 任务取消（REQ-2026-043 镜像批回活，vue taskAssignmentList.dom.test.ts
  // 同语义真链路化）：TEST 行 → 提交进 task_assignment → 安排张三 → 点「取消任务」
  // → PUT /task assigneeName='' 清空，行回「待安排」+ 该行取消按钮消失。
  fnTest(
    ["M03.F02.I03"],
    "任务取消：PUT /api/receipts/{id}/task assigneeName='' 清空分配，行回『待安排』",
    async () => {
      // 隔离：新建 TEST 行（不碰种子行），commissionDate=2099 稳定排列表首
      const created = await firstValueFrom(
        receipts.receiptsCreateReceipt({
          contractId: "CONTRACT-001",
          commissionCode: "WS-TEST-T9-0001",
          commissionDate: "2099-12-31",
          projectName: "T9 任务取消真链路用例",
          clientUnit: "T9 测试委托单位",
          testCategory: "见证取样",
          sampleSource: "现场",
          categoryCode: "RN-101",
          receivedBy: "t9-tester",
        }),
      );
      createdId = created.id;
      expect(createdId).toBeTruthy();
      // 提交进 task_assignment（act 端点，I08 页面级消费）
      await firstValueFrom(
        receipts.receiptsActFlowReceiving({
          ids: [createdId],
          action: "submit",
          operator: "current-user",
        }),
      );
      // 安排张三（任务字段走契约专用端点 PUT /task）
      await firstValueFrom(
        receipts.receiptsAssignTask(createdId, {
          assigneeName: "张三",
          assigneeId: "u-张三",
          plannedTestDate: "2099-12-01",
        }),
      );

      await renderPage();
      await waitFor(
        () => {
          fixture.detectChanges();
          expect(screen.getByText("WS-TEST-T9-0001")).toBeTruthy();
        },
        { timeout: 30_000 },
      );
      // 已安排行才渲染「取消任务」（未分配行只有「安排」）
      await waitFor(
        () => {
          fixture.detectChanges();
          const row = screen.getByText("WS-TEST-T9-0001").closest("tr")!;
          expect(row.textContent).toContain("张三");
          const cancel = Array.from(row.querySelectorAll("button")).find(
            (b) => b.textContent?.trim() === "取消任务",
          );
          expect(cancel).toBeTruthy();
        },
        { timeout: 30_000 },
      );
      const row = screen.getByText("WS-TEST-T9-0001").closest("tr")!;
      const cancel = Array.from(row.querySelectorAll("button")).find(
        (b) => b.textContent?.trim() === "取消任务",
      )!;
      fireEvent.click(cancel);

      // 清空后：人员列回「待安排」占位 + 该行取消按钮消失（行保持可再安排）
      //（真链路 PUT + refetch 多 RTT，waitFor 必须显式放行默认 1s）
      await waitFor(
        () => {
          fixture.detectChanges();
          const r2 = screen.getByText("WS-TEST-T9-0001").closest("tr")!;
          expect(r2.textContent).toContain("待安排");
          expect(
            Array.from(r2.querySelectorAll("button")).some(
              (b) => b.textContent?.trim() === "取消任务",
            ),
          ).toBe(false);
        },
        { timeout: 30_000 },
      );
      // DB 真值收尾：assignee 已清空（空串/null 双容）
      const after = await firstValueFrom(receipts.receiptsGetReceipt(createdId));
      expect(after.assigneeName ?? "").toBe("");
    },
  );
});
