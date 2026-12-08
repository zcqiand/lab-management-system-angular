// 备注 Markdown + 公式渲染（1.B⑫ batch 3，镜像 react 仓 markdown-remark.tsx /
// vue 仓 MarkdownRemark.vue——react-markdown 是 React 专属，angular 同 vue 翻译
// 规则走 markdown-it + @vscode/markdown-it-katex 承接；$...$ 行内 / $$...$$ 独立块）。
// KaTeX CSS 在 src/styles.css 全局 @import（TS 侧 side-effect import CSS 会
// TS2882 缺类型声明，且全局一份语义同 react 仓 main.tsx 入口）。
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from "@angular/core";
import { DomSanitizer, type SafeHtml } from "@angular/platform-browser";
import MarkdownIt from "markdown-it";
import katexPlugin from "@vscode/markdown-it-katex";

// remark 生态同坑在 markdown-it-katex 一样存在：单行 $$f=1$$ 会被当普通
// 文本——「整行以 $$ 起且以 $$ 止」预归一成多行围栏形（正典同款规则）。
function normalizeBlockMath(text: string): string {
  return text.replace(
    /^\$\$(.+)\$\$$/gm,
    (_m: string, inner: string) => `$$\n${inner}\n$$`,
  );
}

// html:false（禁透传原始 HTML，与 react-markdown 默认 rehype-raw 关闭同语义）；
// 渲染产物经 bypassSecurityTrustHtml 进 [innerHTML]——html:false 已在源头封住
// 原始 HTML 注入面，与 react dangerouslySetInnerHTML / vue v-html 同信任模型。
const md = new MarkdownIt({ html: false, breaks: false, linkify: false });
md.use(katexPlugin);

@Component({
  selector: "app-markdown-remark",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="markdown-remark" [innerHTML]="html()"></div>`,
  styles: [
    `
      :host {
        display: block;
        font-size: 0.875rem;
      }
      .markdown-remark :where(p) {
        margin: 0;
      }
    `,
  ],
})
export class MarkdownRemarkComponent {
  /** markdown 原文（含 $...$ / $$...$$ 公式） */
  readonly text = input.required<string>();
  private readonly sanitizer = inject(DomSanitizer);
  readonly html = computed<SafeHtml>(() =>
    this.sanitizer.bypassSecurityTrustHtml(
      md.render(normalizeBlockMath(this.text() ?? "")),
    ),
  );
}
