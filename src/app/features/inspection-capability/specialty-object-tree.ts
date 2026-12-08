// 左树导航组件（1.B⑫ batch 3，镜像 react SpecialtyObjectTree.tsx 1:1）：
// 检测项目页=检测专项一级导航；检测参数页=检测专项→检测项目两级树。
// 树形/testid 同构 CategoryDictList 左树两级化先例（tree-node-<code> /
// tree-count-<code>）；分组与计数由调用页派生（两页计数语义不同：项目页=
// 关联项目数，参数页=挂链参数数）。交互：点击节点过滤右侧网格（选中再点=
// 清除，output 事件回调调用页 signal）；父节点不做折叠展开（导航树节点数少，
// 全展开即可——折叠需求出现再补，CategoryDictList 码表左树同款取舍）。
import { ChangeDetectionStrategy, Component, input, output } from "@angular/core";

export interface TreeLeaf {
  code: string;
  name: string;
  count: number;
}

export interface TreeGroup {
  code: string;
  name: string;
  /** 父节点计数（子叶之和，或专项一级时的直接计数） */
  total: number;
  leaves: TreeLeaf[];
}

@Component({
  selector: "app-specialty-object-tree",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="tree">
      <div class="tree-title">{{ title() }}</div>
      <ul class="tree-body">
        @if (groups().length === 0) {
          <li class="tree-empty">{{ emptyText() }}</li>
        }
        @for (g of groups(); track g.code) {
          <li>
            <button
              type="button"
              (click)="specialtyPick.emit(g.code)"
              [attr.data-testid]="'tree-node-' + g.code"
              [class.group-active]="selectedSpecialty() === g.code && !selectedObject()"
            >
              <span class="truncate">{{ g.name }}</span>
              <span class="tree-count" [attr.data-testid]="'tree-count-' + g.code">{{
                g.total
              }}</span>
            </button>
            @if (g.leaves.length > 0) {
              <ul>
                @for (o of g.leaves; track o.code) {
                  <li>
                    <button
                      type="button"
                      (click)="objectPick.emit(o.code)"
                      [attr.data-testid]="'tree-node-' + o.code"
                      [class.leaf-active]="selectedObject() === o.code"
                    >
                      <span class="truncate">{{ o.name }}</span>
                      <span
                        class="tree-count"
                        [attr.data-testid]="'tree-count-' + o.code"
                        >{{ o.count }}</span
                      >
                    </button>
                  </li>
                }
              </ul>
            }
          </li>
        }
      </ul>
    </aside>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .tree {
        background: #fff;
        border-radius: 0.25rem;
        box-shadow: 0 1px 2px rgb(0 0 0 / 0.06);
        overflow: hidden;
        display: flex;
        flex-direction: column;
        min-height: 0;
      }
      .tree-title {
        padding: 0.5rem 0.75rem;
        font-size: 0.75rem;
        font-weight: 600;
        color: #6b7280;
        background: #f9fafb;
        border-bottom: 1px solid #e5e7eb;
        flex-shrink: 0;
      }
      .tree-body {
        flex: 1;
        overflow-y: auto;
        min-height: 0;
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .tree-empty {
        padding: 1rem 0.75rem;
        font-size: 0.875rem;
        color: #9ca3af;
        text-align: center;
      }
      .tree-body ul {
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .tree-body button {
        width: 100%;
        text-align: left;
        padding: 0.5rem 0.75rem;
        font-size: 0.875rem;
        display: flex;
        align-items: center;
        gap: 0.25rem;
        border: none;
        border-left: 2px solid transparent;
        background: #f9fafb;
        color: #1f2937;
        font-weight: 500;
        cursor: pointer;
      }
      .tree-body button:hover {
        background: #f3f4f6;
      }
      .tree-body ul button {
        padding-left: 1.5rem;
        font-weight: 400;
        background: transparent;
        color: #374151;
      }
      .tree-body ul button:hover {
        background: #f9fafb;
      }
      button.group-active {
        background: #eff6ff;
        color: #1d4ed8;
        border-left-color: #2563eb;
      }
      button.leaf-active {
        background: #eff6ff;
        color: #1d4ed8;
        font-weight: 500;
        border-left-color: #2563eb;
      }
      .truncate {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .tree-count {
        margin-left: auto;
        font-size: 0.75rem;
        color: #9ca3af;
        font-variant-numeric: tabular-nums;
      }
    `,
  ],
})
export class SpecialtyObjectTreeComponent {
  readonly title = input.required<string>();
  readonly groups = input.required<TreeGroup[]>();
  readonly emptyText = input.required<string>();
  readonly selectedSpecialty = input<string>("");
  readonly selectedObject = input<string>("");
  /** 专项节点点击（选中再点=清除，由调用页 signal 翻转） */
  readonly specialtyPick = output<string>();
  /** 项目叶节点点击（仅 parameters 视图挂叶，objects 页无叶不触发） */
  readonly objectPick = output<string>();
}
