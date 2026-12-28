// BackendSwitcher — 运行时选择 lab 家族七栈注册表后端（msw 仓 2026-09-17 已删）。
// 移植自 lab-management-system-react/src/components/app/backend-switcher.tsx
//（REQ-2026-031）。2026-09-23 用户裁定收窄 ADR-0014：恢复后端切换器，
// dev/书稿演示需要在一套前端下对比真后端。
// 1.C-4（2026-12-09 人裁五裁之一②③④，正典 saasp acb0443）：切换器只放登录
// 界面（AppShell 内页挂载撤、登录页补挂）；「env 默认」档退役（注册表无此档，
// 未选择即真默认 nextjs）；下拉加宽 panelClass=backend-menu-panel（mat-menu
// overlay 面板组件样式够不到，全局 styles.css 承载 min-width:20rem）。
//
// variant：sidebar=侧栏深底（白字 white/70）/ plain=登录页浅卡（石板灰字）。
//
// 切换语义（backend-config.ts）：写 localStorage 覆盖 → 清本机会话
//（跨后端 token 不通用，陈旧 token 401）→ 整页刷新拉新后端数据。
import { ChangeDetectionStrategy, Component, inject, input } from "@angular/core";
import { MatIconModule } from "@angular/material/icon";
import { MatMenuModule } from "@angular/material/menu";
import { MatButtonModule } from "@angular/material/button";
import {
  SELECTABLE_BACKENDS,
  getActiveBackend,
  setBackendOverride,
  type BackendMode,
} from "../../api/backend-config";
import { AuthStoreService } from "../../state/auth-store.service";
import { t } from "../../i18n";

@Component({
  selector: "app-backend-switcher",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatMenuModule, MatIconModule],
  template: `
    <button
      mat-button
      [matMenuTriggerFor]="menu"
      data-testid="backend-switcher-trigger"
      [title]="
        t('backend.currentTitle', { label: active().label, baseUrl: active().baseUrl })
      "
      class="trigger"
      [class.trigger-plain]="variant() === 'plain'"
    >
      <mat-icon>dns</mat-icon>
      <span class="mode">{{ active().mode }}</span>
      <mat-icon class="small">unfold_more</mat-icon>
    </button>
    <mat-menu
      #menu="matMenu"
      xPosition="after"
      [hasBackdrop]="true"
      panelClass="backend-menu-panel"
    >
      <div class="menu-label">{{ t("backend.switch") }}</div>
      @for (b of backends; track b.mode) {
        <button
          mat-menu-item
          (click)="onPick(b.mode)"
          [attr.data-testid]="'backend-option-' + b.mode"
          [class.active]="b.mode === active().mode"
        >
          <span class="col">
            <span class="label">{{ b.label }}</span>
            <span class="url">{{ b.baseUrl }}</span>
          </span>
        </button>
      }
    </mat-menu>
  `,
  styles: [
    `
      .trigger {
        width: 100%;
        justify-content: flex-start;
        gap: 0.5rem;
        color: rgb(255 255 255 / 0.7);
        font-size: 0.75rem;
      }
      /* plain 变体（1.C-4）：登录页浅卡上的石板灰字（sidebar 白字在浅底不可读） */
      .trigger-plain {
        color: rgb(51 65 85);
      }
      .mode {
        font-family: monospace;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .small {
        margin-left: auto;
        transform: scale(0.75);
        opacity: 0.6;
      }
      .menu-label {
        padding: 0.5rem 1rem;
        font-size: 0.75rem;
        opacity: 0.6;
      }
      .col {
        display: flex;
        flex-direction: column;
      }
      .label {
        font-weight: 500;
      }
      .url {
        font-size: 0.7rem;
        font-family: monospace;
        opacity: 0.55;
      }
    `,
  ],
})
export class BackendSwitcher {
  private readonly store = inject(AuthStoreService);
  readonly t = t;

  /** sidebar=AppShell 侧栏深底 / plain=登录页浅卡（1.C-4 登录页补挂用） */
  readonly variant = input<"sidebar" | "plain">("sidebar");

  // 七栈注册表按构建形态选表（2026-12-07 扩容批；SELECTABLE_BACKENDS 模块装载
  // 时定格，saas-angular backend-badge 同款消费形状）
  readonly backends = SELECTABLE_BACKENDS;

  /** 挂载时读一次即可：整页刷新是切换的唯一出口，不存在运行中变位（react 同款） */
  private readonly activeEntry = getActiveBackend();
  active(): { mode: string; label: string; baseUrl: string } {
    return this.activeEntry;
  }

  private switching = false;

  onPick(mode: BackendMode): void {
    if (mode === this.activeEntry.mode || this.switching) return;
    this.switching = true;
    setBackendOverride(mode);
    this.store.clearPersistedSession();
    window.location.reload();
  }
}
