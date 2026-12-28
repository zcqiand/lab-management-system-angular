// 流程阶段显示名——FlowStatus 枚举值来自 orval model
// （src/api/endpoints/model/flowStatus），契约不携带展示标签。本地 zh 字面
// map（FLOW_STAGE_LABELS）已随 2026-12-28 内页波 R-D1 退役：最后三个消费面
// （receipts-list / receipt-detail / data-entry）改走 flowStageLabel 六语目录代理。
// 移植自 lab-management-system-react/src/lib/flow-labels.ts（REQ-2026-031）。
import type { FlowStatus } from "../../api/endpoints/model/flowStatus";
import { t as defaultT } from "../../i18n";

/** 流程阶段显示名（六语目录 flow.stage.*；2026-12-28 内页波 R-C 引入，R-D1 全面收口）。 */
export function flowStageLabel(
  status: FlowStatus,
  translate: (key: string) => string = defaultT,
): string {
  return translate(`flow.stage.${status}`);
}
