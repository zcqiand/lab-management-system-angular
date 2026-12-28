// ModelsPage — 薄 wrapper（react src/pages/ModelsPage.tsx 1:1 转写）。
// M04.F06 型号维护 — CategoryDictList endpoint=/models（saas 菜单 m-models）。
// ④批 B3 归位：editDataFn I02→I03（更新语义正主，react 正典四页同形；
// 旧注记「react I03 已废弃不入镜像」已证伪——react 树 M04.F06.I03=更新型号 已上线）。
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { t } from "../../i18n";
import { CategoryDictListComponent } from "../features/dicts/category-dict-list";

@Component({
  selector: "app-models-page",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CategoryDictListComponent],
  template: `
    <app-category-dict-list
      endpoint="/models"
      [title]="t('dict.models.title')"
      dataFn="M04.F06.I01"
      createDataFn="M04.F06.I02"
      editDataFn="M04.F06.I03"
      deleteDataFn="M04.F06.I04"
    />
  `,
})
export class ModelsPageComponent {
  readonly t = t;
}
