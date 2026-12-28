// ReportArchivePage — 薄 wrapper（react src/pages/ReportArchivePage.tsx 1:1 转写）。
// M03.F08 报告归档 — 流程线第七环节。
// ④批 B1 锚位归位（b209d51 先例、react FlowStagePage 同构）：
//   viewDataFn=I02 查看详情面；actionDataFn=I05 act 语义（归档完成/退回按钮族）。
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { t } from "../../i18n";
import { ReportPhasePageComponent } from "../features/reports/report-phase-page";

@Component({
  selector: "app-report-archive-page",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReportPhasePageComponent],
  template: `
    <app-report-phase-page
      [title]="t('report.archive.title')"
      subtitle="归档完成后进入已完成（flowStatus=archived）"
      stage="archived"
      [submitLabel]="t('report.archive.submit')"
      i01DataFn="M03.F08.I01"
      viewDataFn="M03.F08.I02"
      actionDataFn="M03.F08.I05"
    />
  `,
})
// @entry M03.F08.I01 归档队列
// @entry M03.F08.I02 查看详情面（viewDataFn 透传 ReportPhasePage）
// @entry M03.F08.I05 归档完成按钮（actionDataFn 透传 ReportPhasePage）
export class ReportArchivePageComponent {
  readonly t = t;
}
