// ReportApprovePage — 薄 wrapper（react src/pages/ReportApprovePage.tsx 1:1 转写）。
// M03.F06 报告批准 — 流程线第五环节。
// ④批 B1 锚位归位（b209d51 先例、react FlowStagePage 同构）：
//   viewDataFn=I02 查看详情面；actionDataFn=I05 act 语义（批准/退回按钮族）。
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { t } from "../../i18n";
import { ReportPhasePageComponent } from "../features/reports/report-phase-page";

@Component({
  selector: "app-report-approve-page",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReportPhasePageComponent],
  template: `
    <app-report-phase-page
      [title]="t('report.approve.title')"
      subtitle="批准后进入报告发放（flowStatus=approval）"
      stage="approval"
      [submitLabel]="t('report.approve.submit')"
      i01DataFn="M03.F06.I01"
      viewDataFn="M03.F06.I02"
      actionDataFn="M03.F06.I05"
    />
  `,
})
// @entry M03.F06.I01 批准队列
// @entry M03.F06.I02 查看详情面（viewDataFn 透传 ReportPhasePage）
// @entry M03.F06.I05 批准按钮（actionDataFn 透传 ReportPhasePage）
export class ReportApprovePageComponent {
  readonly t = t;
}
