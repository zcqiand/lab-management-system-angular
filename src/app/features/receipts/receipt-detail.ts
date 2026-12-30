// M03.F09 接样单详情 — 流程线任一环节可查看的详情页（路由 /receipts/:id）。
// 移植自 lab-management-system-react/src/features/receipts/ReceiptDetail.tsx
//（REQ-2026-031 L-T3①，行为 1:1；react useParams → ActivatedRoute）。
//
// UI 模式（对齐 REF nextjs ReceiptDetailPage）：
//   - 接样信息表（委托书 / 工程 / 取样 / 检测类别 / 流程状态 / 报告参数等）
//   - 流程历史时间线（M03.F09.I02，flowHistory 全部条目按 at 倒序）
//   - 「报告预览」按钮（M03.F09.I03）→ 弹窗（print 渲染服务 SPA 直连链在
//     data-entry/report-preview-modal，本组件只是 mat-dialog 薄壳宿主）
//   - 「返回」按钮 → history back
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { Location } from "@angular/common";
import { ActivatedRoute } from "@angular/router";
import { MatButtonModule } from "@angular/material/button";
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from "@angular/material/dialog";
import { firstValueFrom } from "rxjs";

import { PageLoadingComponent } from "../../ui/page-loading.component";
import { t, getLocale } from "../../../i18n";
import { pickI18n } from "../../../i18n/pick-i18n";
import { flowStageLabel } from "../../lib/flow-labels";
import { ReceiptsService } from "../../../api/endpoints/receipts/receipts.service";
import { ReportPreviewModalComponent } from "../data-entry/report-preview-modal";
import type { FlowAction } from "../../../api/endpoints/model/flowAction";
import type { SampleReceipt } from "../../../api/endpoints/model/sampleReceipt";

@Component({
  selector: "app-receipt-detail",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatDialogModule, PageLoadingComponent],
  template: `
    @if (loading()) {
      <app-page-loading />
    } @else if (error(); as err) {
      <div class="error-page">{{ err }}</div>
    } @else if (receipt(); as r) {
      <div class="page">
        <div class="card">
          <div class="card-head">
            <!-- @entry M03.F09.I01 接样单详情页 -->
            <h3>{{ t("receiptDetail.pageTitle", { code: r.commissionCode }) }}</h3>
            <div class="head-ops">
              <button mat-button (click)="openPreview()" data-fn="M03.F09.I03">
                {{ t("receiptDetail.preview") }}
              </button>
              <button mat-button (click)="back()">{{ t("receiptDetail.back") }}</button>
            </div>
          </div>
          <div class="fields">
            <div>
              <span class="k">{{ t("receiptDetail.commissionCode") }}</span
              >{{ r.commissionCode }}
            </div>
            <div>
              <span class="k">{{ t("receiptDetail.commissionDate") }}</span
              >{{ r.commissionDate }}
            </div>
            <!-- refdata-i18n 孪生消费点（en 残留收口）：12 字段经 pickI18n 按 locale
                 取值（缺键回基列，zh-CN 永远走基列） -->
            <div>
              <span class="k">{{ t("receiptDetail.projectName") }}</span
              >{{ twinOf(r.projectName, r.projectNameI18n) || "—" }}
            </div>
            <div>
              <span class="k">{{ t("receiptDetail.clientUnit") }}</span
              >{{ twinOf(r.clientUnit, r.clientUnitI18n) || "—" }}
            </div>
            <div>
              <span class="k">{{ t("receiptDetail.buildingUnit") }}</span
              >{{ twinOf(r.buildingUnit, r.buildingUnitI18n) || "—" }}
            </div>
            <div>
              <span class="k">{{ t("receiptDetail.supervisorUnit") }}</span
              >{{ twinOf(r.supervisorUnit, r.supervisorUnitI18n) || "—" }}
            </div>
            <div>
              <span class="k">{{ t("receiptDetail.constructionUnit") }}</span
              >{{ twinOf(r.constructionUnit, r.constructionUnitI18n) || "—" }}
            </div>
            <div>
              <span class="k">{{ t("receiptDetail.witnessUnit") }}</span
              >{{ twinOf(r.witnessUnit, r.witnessUnitI18n) || "—" }}
            </div>
            <div>
              <span class="k">{{ t("receiptDetail.witness") }}</span
              >{{ twinOf(r.witness, r.witnessI18n) || "—" }}
            </div>
            <div>
              <span class="k">{{ t("receiptDetail.inspector") }}</span
              >{{ twinOf(r.inspector, r.inspectorI18n) || "—" }}
            </div>
            <div>
              <span class="k">{{ t("receiptDetail.samplingLocation") }}</span
              >{{ twinOf(r.samplingLocation, r.samplingLocationI18n) || "—" }}
            </div>
            <div>
              <span class="k">{{ t("receiptDetail.receivedBy") }}</span
              >{{ twinOf(r.receivedBy, r.receivedByI18n) || "—" }}
            </div>
            <div>
              <span class="k">{{ t("receiptDetail.reportCategory") }}</span
              >{{ r.categoryCode }}
            </div>
            <div>
              <span class="k">{{ t("receiptDetail.testCategory") }}</span
              >{{ twinOf(r.testCategory, r.testCategoryI18n) || "—" }}
            </div>
            <div>
              <span class="k">{{ t("receiptDetail.sampleSource") }}</span
              >{{ twinOf(r.sampleSource, r.sampleSourceI18n) || "—" }}
            </div>
            <div>
              <span class="k">{{ t("receiptDetail.contractId") }}</span
              >{{ r.contractId }}
            </div>
            <div>
              <span class="k">{{ t("receiptDetail.flowStatus") }}</span
              >{{ flowStageLabel(r.flowStatus) }}
            </div>
            <div>
              <span class="k">{{ t("receiptDetail.result") }}</span
              >{{ resultLabel(r) }}
            </div>
            @if (r.assigneeName) {
              <div>
                <span class="k">{{ t("receiptDetail.assignee") }}</span
                >{{ r.assigneeName }}
              </div>
            }
            @if (r.plannedTestDate) {
              <div>
                <span class="k">{{ t("receiptDetail.plannedTestDate") }}</span
                >{{ r.plannedTestDate }}
              </div>
            }
            @if (r.reportCode) {
              <div>
                <span class="k">{{ t("receiptDetail.reportCode") }}</span
                >{{ r.reportCode }}
              </div>
            }
          </div>
        </div>

        <!-- @entry M03.F09.I02 流程历史时间线（按 at 倒序） -->
        <div class="card" data-fn="M03.F09.I02">
          <div class="card-head">
            <h3>{{ t("receiptDetail.flowHistory") }}</h3>
          </div>
          <div class="card-body">
            @if (history().length === 0) {
              <div class="empty">{{ t("receiptDetail.flowHistoryEmpty") }}</div>
            } @else {
              <ol class="timeline">
                @for (h of history(); track $index) {
                  <li>
                    <span class="muted-xs">{{ h.at }}</span>
                    <span class="action">{{ actionLabel(h.action) }}</span>
                    <span class="stage">
                      {{ flowStageLabel(h.from) }} → {{ flowStageLabel(h.to) }}
                    </span>
                    <span class="muted-xs"
                      >{{ t("receiptDetail.operator") }}{{ h.operator }}</span
                    >
                    @if (h.reason) {
                      <span class="muted-xs"
                        >{{ t("receiptDetail.reason") }}{{ h.reason }}</span
                      >
                    }
                  </li>
                }
              </ol>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .page {
        padding: 1rem;
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }
      .card {
        border: 1px solid #e2e8f0;
        border-radius: 0.5rem;
      }
      .card-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.75rem 1rem;
      }
      .head-ops {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }
      h3 {
        font-size: 1rem;
        font-weight: 600;
        margin: 0;
      }
      .fields {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.5rem 1rem;
        padding: 0 1rem 1rem;
        font-size: 0.875rem;
      }
      .k {
        color: #64748b;
      }
      .card-body {
        padding: 0 1rem 1rem;
      }
      .timeline {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
      .timeline li {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        border-left: 2px solid #e2e8f0;
        padding-left: 0.75rem;
      }
      .action {
        font-weight: 500;
        font-size: 0.875rem;
      }
      .stage {
        font-size: 0.875rem;
        color: #475569;
      }
      .muted-xs {
        font-size: 0.75rem;
        color: #94a3b8;
      }
      .empty {
        padding: 1rem 0;
        text-align: center;
        font-size: 0.875rem;
        color: #94a3b8;
      }
      .error-page {
        padding: 2rem;
        color: #dc2626;
      }
    `,
  ],
})
export class ReceiptDetailComponent {
  readonly t = t;
  readonly flowStageLabel = flowStageLabel;

  /** refdata-i18n 孪生消费点（en 残留收口）：模板内调用（渲染期读 locale signal
   *  被追踪，setLocale 即重渲）。缺键回基列不跨语言。 */
  readonly twinOf = (
    value: string | null | undefined,
    i18n: Record<string, string> | null | undefined,
  ): string => pickI18n(value, i18n, getLocale());

  private readonly api = inject(ReceiptsService);
  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);
  private readonly dialog = inject(MatDialog);

  readonly receipt = signal<SampleReceipt | null>(null);
  readonly history = signal<SampleReceipt["flowHistory"]>([]);
  // B6 加载态：首屏即视为加载中（详情未到前不渲染 null/壳）
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  constructor() {
    const id = this.route.snapshot.paramMap.get("id");
    if (!id) {
      // B6 修复 R1：loading 初值 true，id 缺失早退也必须落定，否则整页永久 PageLoading
      this.loading.set(false);
      return;
    }
    void this.load(id);
  }

  private async load(id: string): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const r = await firstValueFrom(this.api.receiptsGetReceipt(id));
      this.receipt.set(r);
      // 时间线按 at 倒序（react 同款）
      this.history.set(
        [...(r.flowHistory ?? [])].sort((a, b) => b.at.localeCompare(a.at)),
      );
    } catch (e) {
      this.error.set(
        (e as { message?: string }).message || t("receiptDetail.loadFailed"),
      );
    } finally {
      this.loading.set(false);
    }
  }

  resultLabel(r: SampleReceipt): string {
    return r.result === "pass"
      ? t("flow.result.pass")
      : r.result === "fail"
        ? t("flow.result.fail")
        : "—";
  }

  actionLabel(a: FlowAction): string {
    return a === "submit"
      ? t("flow.action.submit")
      : a === "return"
        ? t("flow.action.return")
        : t("flow.action.withdraw");
  }

  back(): void {
    this.location.back();
  }

  openPreview(): void {
    const r = this.receipt();
    if (!r) return;
    void this.dialog.open(ReportPreviewDialogComponent, {
      width: "72rem",
      data: { receipt: r },
    });
  }
}

/**
 * 报告预览弹窗宿主（mat-dialog 薄壳）。真链路在 data-entry 域的
 * ReportPreviewModalComponent（print 渲染服务 SPA 直连三步链，fc6c504 同款；
 * REQ-2026-031 L-T3③-tail 真化）；标题「报告预览 — {委托书编号}」由其内部
 * header 提供（react ReportPreviewModal 同源），无模板分支语义 1:1。
 */
@Component({
  selector: "app-report-preview-dialog",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, ReportPreviewModalComponent],
  template: `
    <mat-dialog-content class="preview-host">
      <app-report-preview-modal
        [open]="true"
        [receipt]="data.receipt"
        (closed)="ref.close()"
      />
    </mat-dialog-content>
  `,
  styles: [
    `
      .preview-host {
        margin: 0;
        padding: 0;
        max-height: 94vh;
      }
    `,
  ],
})
export class ReportPreviewDialogComponent {
  readonly data: { receipt: SampleReceipt } = inject(MAT_DIALOG_DATA);
  readonly ref = inject<MatDialogRef<ReportPreviewDialogComponent, void>>(MatDialogRef);
}
