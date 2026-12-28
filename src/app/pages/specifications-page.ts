// SpecificationsPage — 薄 wrapper（react src/pages/SpecificationsPage.tsx 1:1 转写）。
// M04.F07 规格维护 — CategoryDictList endpoint=/specifications（saas 菜单 m-specs）。
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { t } from "../../i18n";
import { CategoryDictListComponent } from "../features/dicts/category-dict-list";

@Component({
  selector: "app-specifications-page",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CategoryDictListComponent],
  template: `
    <app-category-dict-list
      endpoint="/specifications"
      [title]="t('dict.specifications.title')"
      dataFn="M04.F07.I01"
      createDataFn="M04.F07.I02"
      editDataFn="M04.F07.I03"
      deleteDataFn="M04.F07.I04"
    />
  `,
})
export class SpecificationsPageComponent {
  readonly t = t;
}
