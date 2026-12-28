// GradesPage — 薄 wrapper（react src/pages/GradesPage.tsx 1:1 转写）。
// M04.F08 等级维护 — CategoryDictList endpoint=/grades（saas 菜单 m-grades）。
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { t } from "../../i18n";
import { CategoryDictListComponent } from "../features/dicts/category-dict-list";

@Component({
  selector: "app-grades-page",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CategoryDictListComponent],
  template: `
    <app-category-dict-list
      endpoint="/grades"
      [title]="t('dict.grades.title')"
      dataFn="M04.F08.I01"
      createDataFn="M04.F08.I02"
      editDataFn="M04.F08.I03"
      deleteDataFn="M04.F08.I04"
    />
  `,
})
export class GradesPageComponent {
  readonly t = t;
}
