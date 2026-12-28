// BrandsPage — 薄 wrapper（react src/pages/BrandsPage.tsx 1:1 转写）。
// M04.F09 牌号维护 — CategoryDictList endpoint=/brands（saas 菜单 m-brands）。
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { t } from "../../i18n";
import { CategoryDictListComponent } from "../features/dicts/category-dict-list";

@Component({
  selector: "app-brands-page",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CategoryDictListComponent],
  template: `
    <app-category-dict-list
      endpoint="/brands"
      [title]="t('dict.brands.title')"
      dataFn="M04.F09.I01"
      createDataFn="M04.F09.I02"
      editDataFn="M04.F09.I03"
      deleteDataFn="M04.F09.I04"
    />
  `,
})
export class BrandsPageComponent {
  readonly t = t;
}
