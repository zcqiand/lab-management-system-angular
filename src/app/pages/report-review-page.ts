// ReportReviewPage — 薄 wrapper（react src/pages/ReportReviewPage.tsx 1:1 转写）。
// M03.F05 报告审核 — 流程线第四环节。
// ④批 B1 锚位归位（b209d51 先例、react FlowStagePage 同构）：
//   viewDataFn=I02 查看详情面（委托书编号链接）；actionDataFn=I07 act 语义
//   （审核通过/退回按钮族），原 i02DataFn 错挂批次提交钮已退役。
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { t } from "../../i18n";
import { ReportPhasePageComponent } from "../features/reports/report-phase-page";

@Component({
  selector: "app-report-review-page",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReportPhasePageComponent],
  template: `
    <app-report-phase-page
      [title]="t('report.review.title')"
      subtitle="审核通过后进入报告批准（flowStatus=review）"
      stage="review"
      [submitLabel]="t('report.review.submit')"
      i01DataFn="M03.F05.I01"
      viewDataFn="M03.F05.I02"
      actionDataFn="M03.F05.I07"
    />
  `,
})
// @entry M03.F05.I01 审核队列
// @entry M03.F05.I02 查看详情面（viewDataFn 透传 ReportPhasePage）
// @entry M03.F05.I07 审核通过按钮（actionDataFn 透传 ReportPhasePage）
export class ReportReviewPageComponent {
  readonly t = t;
}
