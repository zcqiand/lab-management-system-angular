// ReportIssuePage — 薄 wrapper（react src/pages/ReportIssuePage.tsx 1:1 转写）。
// M03.F07 报告发放 — 流程线第六环节（提交时自动生成报告编号）。
// ④批 B1 锚位归位（b209d51 先例、react FlowStagePage 同构）：
//   viewDataFn=I02 查看详情面；actionDataFn=I05 act 语义（发放/退回按钮族）。
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { t } from "../../i18n";
import { ReportPhasePageComponent } from "../features/reports/report-phase-page";

@Component({
  selector: "app-report-issue-page",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReportPhasePageComponent],
  template: `
    <app-report-phase-page
      [title]="t('report.issue.title')"
      subtitle="发放后进入归档（flowStatus=issuance，提交时自动生成报告编号）"
      stage="issuance"
      [submitLabel]="t('report.issue.submit')"
      i01DataFn="M03.F07.I01"
      viewDataFn="M03.F07.I02"
      actionDataFn="M03.F07.I05"
    />
  `,
})
// @entry M03.F07.I01 发放队列
// @entry M03.F07.I02 查看详情面（viewDataFn 透传 ReportPhasePage）
// @entry M03.F07.I05 发放按钮（actionDataFn 透传 ReportPhasePage）
export class ReportIssuePageComponent {
  readonly t = t;
}
