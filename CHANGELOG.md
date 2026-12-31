# CHANGELOG

格式参照 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [Unreleased]

- feat(print-al): **报告预览链 Accept-Language + ORG_INFO 六语镜像（2026-12-31，四仓镜像波③，正典=lab-nextjs 六语化批 v0.4.0-20261231，vue 仓 a596e5a 波① / react 仓 874868d 波②）**——①print render 请求始终带 `Accept-Language: <当前 UI locale>`（zh-CN 也带，与 nextjs 逐字节同形；仅 render 步带，templates/schema 两步不带），print 侧按头选模板语种；②机构信息 `ORG_INFO: Record<Locale, OrgInfo>` 六语常量（`src/app/features/data-entry/org-info.ts`，nextjs 逐字拷贝仅 import 行适配 `@/i18n`；zh-CN=原单例值逐字保真，译名用户批 2026-12-31），`ReportPreviewModalComponent` 机构栏随 UI 语种出对应译名，替换原 `org = null` 恒空缺口；locale 入组件 signal 依赖面（弹窗开着切语种整链重跑）。接线：`localeSignal()` 读数进 constructor effect 依赖面（angular 特有：对位 nextjs effect deps / vue watch 源 / react deps）；`renderPdfViaPrintService`/`renderPreview` 链参数加 `locale`，两调用点（主渲染 run() + ext 补录重渲 handleExtSubmit）传 `ORG_INFO[locale]`。测试 `report-preview-modal.locale.spec.ts` 3 例 red-first（fnTest M03.F09.I03；AL 头捕获仅 render 分支 + templates/schema 键面无外溢断言 + 开窗切语种二渲断言；stub/mount 配方照本仓 report-preview-modal.spec.ts——TestBed provider 逐服务打桩 + 全局 fetch stub 分流三端点；**测试卫生教训（vue/react 仓同款）**：locale 入依赖面后未销毁的 fixture 会在下用例 setLocale 时重跑渲染污染共享捕获数组——afterEach 必须 destroy 本文件全部 fixture；**裸 vitest 直跑 spec 报 SyntaxError 假象**：本仓测试须经 unit-test builder（`ng test`）跑，builder 的 Angular 变换插件缺失时连既有 spec 也全红——本地迭代用 `ng test --include "<glob>"` 过滤）。phase lock：angular 栈不在 phase_paths 映射，手动 `phase.py --to red` 工具正门入红，L4 红证 2027-01-01T04:47:34+0800（模块缺失编译红）→出红→实现→新 spec 3/3 + 既有 spec 8/8 绿→全门 L0-L5 exit 0（首轮 L1 Prettier 红，--write 后全绿）。契约零改动（print 侧上批已钉），兄弟仓同步清单：flutter 仓镜像待办（四仓收官仅余 flutter）。

- docs(i18n): **五语验收截图 B 案复拍重分发（2026-12-30，用户实付「i18n-en-contracts.png 数据行仍有中文」）**——`docs/screenshots/i18n-<locale>-<page>.png` 30 张全量覆盖。旧批截图用 base alice+孪生路径（A 案），en 语下数据行仍是中文基列；本批经用户裁定改 **B 案 per-locale 用户路径**复拍：每 locale 登 alice-<suffix>（en/tw/ja/de/es）→ acme-<locale> 语言租户 → 语言副本行（译文住基列、孪生 NULL 属预期）。tour 同批修：per-locale 登录 + context locale 配对（AL 头由浏览器承担）+ 锚表改副本行基列真值（基行孪生列与副本行基列译文分叉实证四面：en Building≠Construction、de Baumaterialien≠Baustoffe、ja、parameters-en，搜孪生文本在副本行集合三路全不中=空）。数据行语言=租户语言 ✓；**UI chrome 语言=内页六语波镜像挂账面（angular 尤显），非本批范围**。伴随收口：nextjs schema 陈旧重 pull（孪生列进 Drizzle，A 案同批修通）。

- fix(i18n): **en 残留收口收尾——接样列表双列/合同下拉与流程三页 projectName 列接 pickI18n（2026-12-30，dae738e 镜像批收尾 sweep 补笔，正典=nextjs f8f6550）**——①`receipts-list` projectName/clientUnit 两列+新建/编辑弹窗（`ReceiptFormDialogComponent`）合同下拉 option 项目名接 `twinOf`（弹窗是独立组件，主组件 `twinOf` 不共享——首跑 TS2339 实付）；②`report-phase-page`/`task-assignment-list`/`data-entry` 三流程页 projectName 列接 `twinOf`（各组件新增同构 helper：`pickI18n(value, i18n, getLocale())` 渲染期读 locale signal 被追踪，setLocale 即重渲）。表单 input 预填值=数据面不动（vue 批同裁定）；report-template-data 打印载荷 receipt 字段=打印数据面不动（nextjs Task 9 只接报告标题/参数名字典名同口径）。测试：`receipts-i18n-wave2.spec.ts` 6 例 red-first（列表 en 双列/下拉 en/zh 基线 + 流程三页 en 各 1；密闭桩 stub ReceiptsService，report 页走 report-review 路由壳组件）；phase lock：L4 断言红证 5 failed→出红→修（dialog 组件补 helper）→265/265 绿→全门 exit 0；出红后测试定位器一轮修正（en 下「新建」按钮走目录词≠新建字面量——改 `data-fn="M03.F01.I03"` 锚定位，vue 批同款指纹），最终断言以 stash src 回退法补验真红（5 failed）。**兄弟仓同步清单：react（0cfe49a）/vue（34d0da8）同面镜像本批收官；nextjs 正典 f8f6550。**

- fix(i18n): **en 残留收口——孪生接线缺口补接（2026-12-30，正典=nextjs a088eee 同形状镜像）**——五语 tour 截图实付「en 下仍有多处中文」的 angular 侧收口：①`inspection-capability-list` 左树派生（`treeGroups` computed：objects 页专项分组名 / parameters 页专项分组+项目叶名，裸 `s.name`/`o.name` 全接 `pickI18n`）+ 专项/项目筛选下拉 `<mat-option>` 接 `nameOf`（标准下拉只显 code 无名面不涉）；②`contracts-list` projectName/clientUnit/witness 三列接 `twinOf`（组件级 `pickI18n(value, i18n, getLocale())` 消费点，仓内 Task 9 `nameOf` 同构；生成 DTO `Contract` 已带孪生字段，零本地类型增补）；③`receipts-list` 检测类别列接 `twinOf`；④`receipt-detail` 详情 12 字段（projectName/clientUnit/buildingUnit/supervisorUnit/constructionUnit/witnessUnit/witness/inspector/samplingLocation/receivedBy/testCategory/sampleSource）全接。**与正典结构差异**：聚合列 `nameByCode` 面 angular 无此渲染面（契约实体不带 junction 聚合列，calculation-method 反查名 Task 12 已接）；FlowStagePage receivedBy 列 angular 列表无（只在详情页，④盖到）；样品轴 5 字段+页签 angular 无渲染面（样品选择器只显 sampleCode）——三面跳过非遗漏。测试 3 文件 11 例 red-first（`contracts-i18n-cells`/`cap-tree-filter-i18n`/`receipts-i18n-columns` 密闭桩 dom 测试：en 孪生命中+zh 不出现+缺键回退基列+zh-CN 基线；fixture 缺 `clientUnitI18n` 假红一轮，补后 11/11 绿）→全门 L0-L5 exit 0。兄弟仓同步清单：react/vue 同形状镜像（正典批已列）。

- docs(i18n): **refdata-i18n 五语验收截图入正式区（2026-12-30，Task 14 Step 3 收尾补落，镜像 nextjs 同批）**——`docs/screenshots/i18n-<locale>-<page>.png` 30 张（五语 × 六页；slug 回退命名，工程设施无 fn ID）。来源=lab e2e `_work/refdata-i18n-tour/`。兄弟仓同步清单：react/vue/nextjs 同批同形。

- feat(i18n): **②UI 字典 dictVerdict——verdict 闭集枚举映射与数据录入卡片接线（2026-12-30，refdata-i18n Task 12，镜像 react 正典 1205ce0）**——`src/i18n/inner-verdict-messages.ts`（verdict.pass/fail 六语，react 逐字复制）+ `src/i18n/dict-verdict.ts`（`dictVerdict(value, locale)` 闭集映射：合格/符合→pass、不合格/不符合→fail，未知值原样回退不抛错）+ inner-messages 合并 + index 导出。**接线面=数据录入 model 卡片四处**（报告页 verdict 已走 `flow.result.*` 键无需接）：`strength-card-base`/`rebar-mech-numeric-card`/`rebar-welding-tensile-card` 增 `verdictDisplay` computed，`soil-compaction-degree-card` 行内经类成员方法 `vDict(v)`——**angular 指纹：模板表达式不能直接引用 import 标识符**（vue script setup 透传不适用），裸 import 进模板=ESLint no-unused-vars 红（L2 首跑实付，改类成员方法后绿）。手选输入侧保持 zh 值（写库闭集非展示面）。TDD：`src/i18n/dict-verdict.spec.ts` 3 例（guard 自动入红 → L4 红证 `Cannot resolve "./dict-verdict"` → 出红区 → 实现 3/3 绿）。门 L0-L5 exit 0（修复 1 轮）。兄弟仓同步清单：nextjs/react-native 同批镜像。

- feat(i18n): **参考数据五语展示接线 pickI18n 镜像波（2026-12-29，refdata-i18n Task 9 P1b，正典=nextjs/react/vue 同签名内核）**——①内核 `src/i18n/pick-i18n.ts`（`pickI18n(value, i18n, locale) -> i18n?.[locale] ?? value ?? ""`；三铁律=不跨语言回退/zh-CN 永走基列/可空全兼容）；②五组件展示接线：inspection-capability-list（ListItem 扩 nameI18n/unitI18n + 模板 nameOf/unitOf）/ category-dict-list（name/remark 双列）/ report-name-list（name/fullName）/ param-interface-list（name）/ calculation-method-list（objectNameByCode/parameterNameByCode 反查 map + remark 进 MarkdownRemark）——模板/模板调用函数渲染期读 `getLocale()` signal 被追踪，setLocale 即重渲（vue ref 内核同构）。③测试 `src/i18n/pick-i18n.spec.ts` 8 例契约钉面 + `src/app/features/inspection-capability/inspectionCapabilityI18n.spec.ts` 2 例真链路 dom（installRealChain 直连 :5201；specialties 种子 en 孪生 setLocale 后渲染英文、brands 种子无孪生回退中文基列=不跨语言回退真链证；不挂功能 ID，工程设施测试）。**门**：全量 L0-L5 exit 0（43 spec 全绿，2026-12-29）。**流程注记（phase lock）**：写 spec 自动入红 → L4 真红两次取证（`Cannot resolve "./pick-i18n"` + en 文本 30s 不出现=接线缺失行为红）→ 出红写实现 → 绿后定稿 spec 补 brands describe 三度入红 → 复跑 L4 落新红证出红 → 全门绿，零 --force。**调试指纹**：dom spec 30s 超时≠测试坏——探针（sleep 后 queryAllByText 计数）证 DOM 全就绪、挂点=实现缺失后 en 断言永不满足，即正确行为红本身。**兄弟仓同步清单**：lab-nextjs / lab-react（本批 Task 9 同形态）/ lab-vue 已收官；lab-react-native 内核件随波。

- chore(api): **契约 67 `*I18n` 孪生扩面 regen 镜像（2026-12-29，refdata-i18n Task 7 镜像波，shared 契约 66 双语列+TypeSpec 67 孪生同批）**——orval 全量 spec 再生成：`src/api/endpoints/model/` 21 文件（`*I18n` 索引签名类型新文件 + 13 实体可选孪生列 nameI18n/unitI18n/remarkI18n/fullNameI18n 等），零业务 import 改动；`orval → prettier --write` 两步连跑（漏 prettier=全仓引号风格漂移假 diff）。真源=shared TypeSpec（同批 commit），本仓为生成物镜像。全门 L0-L5 在案（与本批 Task 9 接线同门禁跑）。

- fix(data): **generated mock 数据码值 ASCII 化镜像波（同 shared seeds 码值规范化批，refdata-i18n 五语批 Task 2）**——`src/data/generated/*.json` 11 文件 672 格段级替换（37 独立中文段 → 通用英文 kebab-case，与 shared `seeds/` slug-map 同表；official_no 同口径），幂等复跑 0 变更。真源=shared `seeds/`（同批 commit），本仓为镜像副本同步。全门 L0-L5 复跑在案。

- feat(i18n): **菜单 i18n B 案镜像波——AppShell menus 查询透传 Accept-Language（2026-12-29，正典=lab-nextjs menus route Accept-Language 选键，react ca133dd / vue 5a3caf2 同批 Task 11）**——`src/app/app-shell/app-shell.ts` menusQ queryFn 读 `getLocale()`：非 default locale 传 `{ headers: { "Accept-Language": locale } }`，默认 zh-CN 不带头（请求形状不变，与 withLocaleParam 非默认才带同口径）；后端按首主子标签选 en 孪生树（`lab-management-en`）。测试 `src/app/app-shell/menus-accept-language.spec.ts` 2 例（en 带头 / zh-CN 无头；HttpTestingController；不挂功能 ID，1.A⑯ 先例）。**门**：全量 L0-L5 exit 0（235 tests，2026-12-29 门禁全绿）。**流程注记**：angular 栈不在 phase_paths 映射（手动 `phase.py --to red` 正门，django/ktor 同族先例；映射补录挂账人裁）；红证 02:42:34 → 出红 → 实现。**测试形状指纹（首版 spec 实付）**：settle 必须在 flush 之后——query pending 且 HttpTestingController 请求未 flush 时 zoneless `whenStable` 永不稳定的 30s 假死；且残留 open 请求使 afterEach verify 抛出跳过 resetTestingModule（无 try/finally）→ 下例 configure 撞「already instantiated」+ 邻仓 technical-requirement-list NG0406 级联污染二连——重排 mount→expectOne→flush→settle + verify try/finally 保 reset 必跑后 NG0406 一并消失。**兄弟仓同步清单**：lab-react（ca133dd）/ lab-vue（5a3caf2）已收官；lab 后端 8 仓随波。

- feat(i18n): **六语内页波 R-D1——接样列表/详情页词条与接线（2026-12-28，镜像 lab-react R-D1 / lab-vue R-D1，正典 lab-nextjs inner-receipt-list/detail）**——目录两件 `src/i18n/inner-receipt-list-messages.ts`（17 receipts./receipt.retest.* × 6 语，**两键本仓化**：receipts.deleteTitle zh-CN 照本仓弹窗「删除接样」（react 正典「删除确认」，vue 同）、receipts.deleteConfirm 照本仓「确认删除接样单 {code}？」（react「确定删除接样「{code}」？」，vue 同）；其余五语保持正典）/ `inner-receipt-detail-messages.ts`（50 receiptDetail.* × 6 语，逐字复制 react，零本仓化）；inner-messages.ts 合流 RECEIPT_LIST+RECEIPT_DETAIL。接线：①receipts-list（h1→receipts.title / 新建接样→receipts.new（含表单弹窗标题创建分支）/ 三态过滤 接样中→flow.stage.receiving、已提交→receipts.submitted（「全部状态」无键不动）/ 搜索 label+钮 common.search / 加载中 common.loading / 表头 委托书编号→flow.col.commissionCode、操作→common.actions（工程名称/委托单位/检测类别/流程状态/创建时间 react 表头值同文但无独立键，保持字面量）/ 流程徽标→flowStageLabel / 行操作 提交→common.submit、编辑→common.edit、删除→common.delete / 删除弹窗 标题+正文+取消接线；错误/通知字面量（提交失败/接样单已…/请选择合同等）vue 同款不接线——vue 未走 saveFailed {message} 形状，本仓照抄）/ ②receipt-detail（页标题 pageTitle{code} / 报告预览/返回 / 21 个字段标签 receiptDetail.* 全接线（react 详情多出的 15 字段本仓无展示面，目录键保留待用）/ 流程历史+空态+操作人+备注 / flowStageLabel 消费 FLOW_STAGE_LABELS 退役 / 结果徽标 resultLabel→flow.result.pass/fail / 动作 actionLabel→flow.action.submit/return/withdraw / 加载失败回退 receiptDetail.loadFailed）/ ③data-entry.ts 流程列改 flowStageLabel（最后一个 FLOW_STAGE_LABELS 消费面）；`src/app/lib/flow-labels.ts` **FLOW_STAGE_LABELS zh map 整体退役**（R-C 保留至本批的最后一个理由消除，文件收缩为 flowStageLabel 单函数）。测试：`src/app/app-shell/inner-i18n-rd1.spec.ts` 4 例（双目录 zh-CN 逐字断言含本仓化两键 + en 正典/占位符形状 + 六语键集对齐 + 键数钉 17/50；不挂功能 ID，1.A⑯ 先例）+ `receipts-list.anchors.spec.ts` 守卫 regex 代理迁移（新建接样/编辑/删除 zh 字面量→receipts.new/common.edit/common.delete 目录键，vue R-D1 同款，勿挂 skip）。**门**：全量 L0-L5 exit 0（233 tests，2026-12-28 门禁全绿）；**phase lock 全程正门**：R-C 卡红区（17:28:48 红、绿跑焚证）由本批 spec 先行真红（TS2307 缺目录 17:44:54）合法出红销案（零 --force）；本批绿期改 anchors spec 二度入红（17:47:04）→ L4 真红（rd1 spec 键数断言 51 误记→50）17:48:49 取证 → 同红期内修完翻绿 → 全门绿。**兄弟仓同步清单**：lab-react / lab-vue 已收官（vue R-C+R-D1 同批 5a95153）；六语内页波 saas 家族随波推进。

- feat(i18n): **六语内页波 R-C——流程/任务安排/报告/汇总页词条与接线（2026-12-28，镜像 lab-react R-C / lab-vue R-C，正典 lab-nextjs inner-flow/task-report/dashboard）**——目录三件 `src/i18n/inner-flow-messages.ts`（44 flow.* × 6 语，逐字复制 react，零本仓化）/ `inner-task-report-messages.ts`（18 task./report.* × 6 语，**两键本仓化**：task.title zh-CN 照本仓「任务分配」（react 正典「任务安排」，vue 同）、report.archive.submit 照本仓「归档完成」（react「归档」，vue 同）；其余五语：zh-TW 随本仓语义（任務分配/歸檔完成），en/ja/de/es 沿正典语义翻译）/ `inner-dashboard-messages.ts`（56 dash.* × 6 语，逐字复制 react，零本仓化——dash.summaryDesc 与 react 正典同文，vue 仓的本仓化不适用本仓）；inner-messages.ts 合流 FLOW+TASK_REPORT+DASHBOARD。接线：①report-phase-page（搜索钮 common.search / 全选 aria common.selectAll / 表头 委托书编号→flow.col.commissionCode、检测结果→flow.col.result、操作→common.actions / 合格不合格→flow.result.pass/fail / 流程阶段→flowStageLabel / 退回→flow.action.return / 退回弹窗 prevStageLabel 改 flowStageLabel(PREV_STAGE[stage]) 传值；工程名称/流程状态/弹窗标题/退回原因等无正典键字面量保持不动）+ 4 报告页 wrapper（[title]/[submitLabel] 改 report.*.title/submit 目录键绑定，副题无键不动）；②task-assignment-list（h1→task.title / 搜索 label+钮 common.search / 加载中 common.loading / 委托书编号→flow.col.commissionCode / 操作→common.actions / 待安排→task.unassigned / 安排→task.assign / 取消任务→task.cancel / 弹窗标题 task.dialogTitle{code} / 弹窗 检测人员*→t("task.assignee")+" *"、计划检测日期*→t("task.plannedDate")+" *"（星号在模板，目录值保持 react 逐字）/ 占位符 task.assigneePlaceholder / 保存 common.save / 保存失败回退 common.saveFailed；表头 检测人员/计划日期 vue 同款不接线（react 表头值与本仓字面量不同文））；③summary-list（dash.* 全接线：报告汇总标题/副题/类别筛选六项/空态 title+desc/状态徽标 STATUS_LABEL→statusLabel() 方法内 t("dash.status.*") 即时取译、未知值回退原值/- / 合格不合格→flow.result.pass/fail / 共 N 条—name→dash.totalLine / 统计五卡 dash.contract|receipt|sample|pendingTask|byStatus + 草稿/审核中/已发→dash.draft|reviewing|issuedCount{count} / 核心指标三卡 dash.metrics|todayTests|unit|reportOutput|generated|pendingReview|issued|qualifiedRate / 材质→t("dash.material."+key) / 漏斗 dash.funnelTitle|noTasks|stage.<key>|common.itemsCount{count}|dash.total{count}|dash.loading / 汇总加载失败回退 dash.summaryLoadFailed；本地 STATUS_LABEL/FUNNEL/MATERIAL zh 字面 map 退役，FUNNEL/MATERIAL 收缩为 key-only 数组）；④`src/app/lib/flow-labels.ts` 增 `flowStageLabel(status, translate?)` 六语目录代理（FLOW_STAGE_LABELS zh map 保留——data-entry/receipts 尚未接线，R-D1 随波退役）。测试 `src/app/app-shell/inner-i18n-rc.spec.ts` 7 例（三目录 zh-CN 逐字断言含本仓化两键 + en 正典/占位符 + 六语键集对齐 + flowStageLabel 双语即时重译；不挂功能 ID，1.A⑯ 先例）。**门**：全量 L0-L5 exit 0（2026-12-28 门禁全绿）；**流程注记（phase lock）**：正门取证→出红→实现→绿后补 spec 修复（import 深度 ../lib）二度入红→全门绿跑焚证不翻 phase=卡红区，残余改动=纯修测试类，--force 人批挂账（ADR-0044 人批通道，vue R-C 同例）——**--force 待人批后补翻 green**。**兄弟仓同步清单**：lab-react / lab-vue 已收官（vue R-C+R-D1 同批 5a95153）；R-D1（inner-receipt-list/detail + receipts 接线 + anchors 守卫 regex 代理改目录键）随波推进。

- feat(i18n): **六语内页波 R-B——字典维护/合同页词条与接线（2026-12-28，镜像 lab-react R-B，正典 lab-nextjs inner-dict/contracts）**——目录两件 `src/i18n/inner-dict-messages.ts`（27 dict.* × 6 语，逐字复制 react，零本仓化）/ `inner-contracts-messages.ts`（43 contracts.* × 6 语，**两键本仓化**：contracts.col.signedDate / contracts.field.entrustedDate zh-CN 照本仓「委托日期」（react 正典「签订日期」），其余五语随 entrusted 语义翻）；inner-messages.ts 合流 DICT+CONTRACTS。接线：CategoryDictList（新建/树头/暂无检测项目/未分类/请选择/拖拽排序/加载中…/暂无数据/拖拽手柄 aria/编辑/删除/四类错误回退；**弹窗标题基础词改 ENTITY_KEY 目录键译文**，退役 title().replace(/(管理|维护)/,"") 派生——en 标题派生不出 entity，目录键才是唯一可靠来源）+ CategoryDictForm/Confirm 弹窗（占位符 t("dict.dialog.create",{entity}) 等）+ 4 字典页 wrapper（[title]=t("dict.<kind>.title")）+ ContractsList（标题/副题/筛选/表头/状态徽标/（无数据）/编辑删除/确认弹窗/表单弹窗 16 字段标签+状态+保存创建）——「确认删除」按钮无正典键保持字面量；common.* 键（保存/取消/确认/编辑/删除/新建/搜索/状态/操作/加载失败/保存失败/删除失败）随接线复用。测试 `src/app/app-shell/inner-i18n-rb.spec.ts` 6 例（双目录 zh-CN 逐字断言含本仓化两键 + en 正典/占位符 + 六语键集对齐 + 双确认弹窗 MAT_DIALOG_DATA/MatDialogRef stub 挂载双语重译；不挂功能 ID，1.A⑯ 先例）。**门**：全量 L0-L5 exit 0（222 tests，2026-12-28）；phase lock 全程正门（红证 16:53 → 出红写实现 → spec 修 stub 二度入红 → L4 真红 NG0201 取证 17:08 → 全门绿 → 凭证出红，零 --force）。**兄弟仓同步清单**：lab-react / lab-vue 已收官；R-C → R-D1 随波推进。

- feat(i18n): **六语内页波 R-A——壳层/共享组件词条与接线（2026-12-28，镜像 lab-react R-A，正典 lab-nextjs inner-shell/common）**——方案 A 只译 UI chrome；zh-CN 与本仓既有字面量逐字一致，**零本仓化**（shell.logout=「登出」与 react 正典同文，vue 仓「退出登录」才走了本仓化）。实现：①目录三件 `src/i18n/inner-common-messages.ts`（38 common.* × 6 语）/ `inner-shell-messages.ts`（34 shell./sidebar./tenant./console./catchall. × 6 语）/ `inner-messages.ts`（merge 导出 INNER_MESSAGES，R-B/R-C/R-D1 域随波追加）；②`messages.ts` 六语表 spread `...INNER_MESSAGES[<locale>]`（MessageKey 随之扩面）；③接线四组件：PageLoading（加载中…）/ TenantSwitcher（选择租户/切换租户/不存在/失败 {message}）/ AppShell（菜单加载中…/菜单加载失败 title+desc/登出，data-fn M01.F05.I04 不动）/ SidebarNav html（aria 主导航/菜单树、（菜单加载中）/（无菜单）、收起/展开菜单、分组 tooltip `{name} · {count} 项`、展开/收起「{name}」title+aria，data-fn M01.F04.I01 不动）；④测试 `src/app/app-shell/inner-i18n-shell.spec.ts` 6 例（目录 zh-CN 断言 + en 正典/占位符形状 + 六语键集对齐 + 三组件双语挂载 setLocale 即时重译；不挂功能 ID——i18n 面属横切 chrome，1.A⑯ 人裁先例同款）。**门**：全量 L0-L5 exit 0（216 tests，2026-12-28）。**兄弟仓同步清单**：lab-react / lab-vue 已收官（R-A 形状同构）；R-B（inner-dict/contracts）→ R-C（flow/task-report/dashboard）→ R-D1（receipts）随波推进。

- feat(i18n): **六语登录镜像波（2026-12-26，TDD red-first，全门 L0-L5 exit 0）**——同批用户需求「saas+lab 案例仓增加英/日/简/繁/德/西六语，登录时选语言并确保界面不变形」（方案 A：Phase 1 只译 UI chrome，数据库/测试数据/后端契约零改动，CT 无需同步；Phase 2 参考数据 code→label 映射挂账）。实现：零依赖 i18n 内核 `src/i18n/{messages,index}.ts`（zh-CN 默认 + zh-TW/en/ja/de/es；原生语言名；zh-CN 键集类型基；signal 驱动 OnPush 模板重渲染；`lab.locale` localStorage + `lab_locale` cookie 回退 + `<html lang>`；`t()` 占位符替换与 zh-CN 回退；`withLocaleParam` 仅非默认语言追加 `?locale=`）+ `src/app/app-shell/language-switcher.ts`（登录页挂载六语选择器，菜单当前项标 `aria-current="true"`）+ `app.config.ts` `provideAppInitializer(initLocale)`；LoginPage 状态改 key+params 即时重译，标题/说明/状态/流程 `overflow-wrap:anywhere`+`word-break:break-word`，切换器 `min-w-0`+ellipsis 防长德语/西语撑破布局；BackendSwitcher 触发 title 与菜单标签本地化；SSO 接收端：callback 在 state 校验通过后落地 `?locale=`（非法忽略；state 不匹配不落地——防伪造 URL 翻语言偏好，同 `?backend=` 姿态），清 URL locale 参数，重走 authorize 分支同批清 locale；authorize 发起端 `withLocaleParam` 随行并保留原参数。测试：`src/i18n/i18n.spec.ts` 10 例 + `src/app/pages/login-i18n.spec.ts` 8 例 + `src/app/pages/login-locale-param.spec.ts` 5 例（共 23 例）；phase lock 合规（L4 红证——新增 aria-current 可访问性标记例实红 → 出红区 → 实现 → 全门 L0-L5 exit 0）。兄弟仓同步清单：lab-nextjs 试点先行；lab-react / lab-vue 本轮同批收官；跨仓共享 i18n SSOT 升格 shared 需人批；Phase 2 参考数据翻译挂账。
- docs(screenshots): **截图审核批①正式件入库（27 张，2026-12-21）**——按功能子项编号+序号命名（M03.F01.I01-01.png 形；dashboard/inspection-calculation-rules 树未挂编号回退 slug），来源=lab-management-system-e2e ui-review 截图 tour 分发（teardown copyShotsToRepos，白名单=manifest 桩）；再生=跑 e2e 仓截图 tour。书/课件天然素材。

- fix(ui): **markdown-remark katex 插件 interop 修复（截图审核批① tour 首航实锤 2026-12-21）**——`@vscode/markdown-it-katex` 是 CJS 包，@angular/build dev-server（ng serve）预打包 interop 把 namespace 对象喂给 `md.use` → `plugin.apply is not a function` 运行时错 → 整 app 白屏（vue 仓同 import 形状在其 vite dev 下正常，angular 侧归一）；修=`default ?? 原值` 归一，正确 interop 下零副作用。门禁此前全绿的原因=ng build/ng test 走 esbuild/jest 路径不复现 vite dev 优化器 interop，首次 ng serve 实跑才暴露。**兄弟仓同步清单**：无（vue/react 形状正常不动）。
- chore(build): **angular.json 补 serve target（@angular/build:dev-server :5212 host 127.0.0.1，镜像 saas-angular 正典；截图审核批① 前置件 2026-12-21）**——Phase 1 骨架 init 起无 dev server，`npm run dev`（ng serve）实际不可跑；本批补装后首次可跑，L1-L4 门面零改动。**兄弟仓同步清单**：无。

- chore(orval): **labRules entry 退役——M06/M04 SSOT 回归 shared 全量 spec（REQ-2026-044 批④ ADR-0062，2026-12-14）**——shared `6b5b6a4` 全量 spec 复活 M06/M04 面，主 lab entry 直吃全量 spec 重新覆盖 8 个 M06/M04 tag 目录（endpoints 零 diff 实证：orval 裸输出 + prettier --write 收尾后 git 零 diff——本仓无 gen-shared 包装脚本，orval→prettier 两步须连跑，漏 prettier=全仓引号风格漂移假 diff）；`orval.config.ts` 摘 labRules entry（其源 rules 仓 generated/openapi/openapi.yaml 随批④ SSOT 回归已物理删除）。**M06→rules 调用地址分流不变**：transport 层 rules-dispatch（http 拦截按路径前缀分流，`src/api/rules-dispatch.ts` SSOT）对生成面无感知。gate L0-L5 全绿。**兄弟仓同步清单**：lab-react（2e0d031）/ lab-vue（20881f4）/ lab-react-native / lab-nextjs 同形状同批；swift/android/harmonyos 消费全量 spec 零 diff 不进本波。

- docs(tree): **树镜像 descope——M06 F01-F10 + M04 F06-F09 81 镜像行翻已废弃（REQ-2026-044 批② sibling 同步批，ADR-0061 人裁凭证，2026-12-14）**——确定性变换脚本产 candidate+patch 文摘（suite _work/descope-transform.py），模型只做转录式小步 Edit（每段提案→--approve→单次 Edit，禁整文件单发 Write），byte-equal 终验；本仓措辞：orval 生成源切 rules yaml，前端直连 rules。

- feat(dicts,inspection): **REQ-2026-044 批② rules 直连镜像（ADR-0061 2026-12-13 人裁：M06 全域+M04 四码表收敛 rules，浏览器直连）**——①`src/api/rules-dispatch.ts` M06 前缀五组入表（specialties / objects / links×3），rules 域 8 组既有前缀合计共 13 组，`resolveRulesBase` 语义不变；②`orval.config.ts` labRules 双入口（input=rules 仓 OpenAPI.yaml，output tags-split 同目录 **no clean**——双入口同目录合并语义，M06/M04 op 面随 rules 契约回流同目录；regen 实测字节级零 diff，业务 import 零改动）；③`rules-dispatch.spec.ts` 7 例（前缀判定/非 rules 域回落/shared op 面回归）。**门**：全量 L0-L5 exit 0（2026-12-14）。**首航指纹**：L4 global-setup 自拉 nextjs :5201 在当日首发窗口反复不健康/卡死（三连），:5201 手动预拉起走「已健康则复用」正门即全绿——冷启动 spawn 竞态挂账观察，非本批引入（global-setup 本批零改动）。**兄弟仓同步清单**：lab-react（e625725）/ lab-vue（97fe120）同批收官；nextjs/flutter 批②随批。

- feat(auth): **1.C-5 接收端落地——OAuth 回跳 ?backend= 参数 + withCredentials 拦截器（2026-12-13 人裁，正典镜像 lab-nextjs 接收端）**——①login-page.ts：阶段 2 authorize 体抽 `runAuthorize(from)` 私有方法（流尾常规入口 + backend 回传落地后的重走入口共用；状态消息 `getApiMode()` **调用时新鲜读**——backend 回传落地要求对新后端发起 authorize，渲染期快照会打回旧后端）；backend apply 块置于 state 校验通过之后（**防伪造 URL 翻用户后端偏好**）：`KNOWN_BACKENDS.some` 校验 + 与当前同值不写覆盖（无谓写入钉）→ 落地即清 code/state/backend（残留 reload 会二次触发落地链）→ replaceState → 重走 authorize（旧 code 只与旧后端 authorize 配对，cookie 按 host 共享不分端口，换 token 必 INVALID_GRANT）。②interceptors.ts：`apiBaseUrlInterceptor` 双 clone 分支（rules 分流 + 主链）补 `withCredentials: true`——react/vue http-client 拦截器恒 withCredentials 同语义（跨源后端 SSO state cookie 往返必需）；绝对 URL 透传不加工保持现状。**测试**：login-page-backend-param.spec.ts 4 例（TestBed 值桩 store/auth/router；重走断言钉「覆盖已落地+authorize 已再发+callback 未发」）+ interceptors-with-credentials.spec.ts 2 例（相对路径 url 前置基址+withCredentials=true / 绝对 URL 透传；`of({})` 须显式 `of({} as HttpEvent<unknown>)` 否则拦截器签名编译红）。**门**：全量 L0-L5 exit 0（2026-12-13）。**流程注记**：angular 栈不在 phase_paths 映射（phase.py 拒绝，同 saas-angular 前例）——红先纪律照走未用 --force。切换器面不挂功能 ID（1.A⑯ 人裁先例）。**兄弟仓同步清单**：lab-react / lab-vue 同批收官；正典=lab-nextjs 接收端 + saasp 发送端。

- 同步契约镜像——四码表 tenantId 摘键 + models 中文 @doc 补齐（shared `8546aa6`..`4d42191` 随批）
- chore(gen-shared regen 镜像波浪·2026-12-12)：shared tsp/models 中文 @doc 补齐
  （shared `8546aa6`+`d44bfed`）→ regen `src/api/endpoints/model/**` 74 文件
  （纯 description 注释增量，零运行时形状变化）。L0-L5 全门绿（此前一轮 L4 红
  两段定性：①vitest forks worker 启动超时=基础设施假红，隔离复跑即逝；②
  `category-dict-list` 折叠测试 `111<111` 真红=lab_test 残留空专项 SP-SMK-001
  （contract-test V015 smoke seed 残留、零对象链接、字典序排首成 parentButtons()[0]，
  折叠空组不隐叶子）——残留已清，残留源挂账人批）。兄弟仓同步：react/vue/nextjs
  同批 regen。

### 2.4-19② 前端三处 UI 对齐（react 正典镜像，2026-12-10）

- fix(contracts): **删除失败反馈面补齐**——askDelete catch 原仅 console.error
  （注释自称「toast.error 语义等价」但 console 用户不可见），补页内
  `error` signal + `role="alert"` `.error-bar` 提示条（receipts-list 正典同款：
  bg #fef2f2 / color #dc2626，模板挂 header 与 toolbar 之间），错误文案取
  `err.message || "删除失败"`。镜像 react af6f6c5 toast.error 语义。
- fix(data-entry): **人员列回退链 `??` → `||`**——取消任务后 assigneeName=""
  （空串非 nullish，`??` 不触发回退 → 渲染空白），照 react TaskAssignmentList
  L147 用 `||`；projectName/plannedTestDate 两列仅 nullish 回退语义保持 `??`。
- test: contracts-list.spec 新增密闭失败路径用例（stub ContractsService：
  delete 抛 `{message:"删除失败：后端拒绝"}`，断言 role=alert 错误条可见——
  真链路无法确定性让 DELETE 失败且不毁种子数据）；data-entry.spec 新增
  assigneeName="" 回退链回归锚（stub ReceiptsService，人员列 "—" +
  计划日期列照常渲染）。两用例均不挂新功能 ID（反馈面补齐，L5 锚不动）。
- **TDD 红证实录**：contracts「role=alert 不存在」+ data-entry「cells[2]=''≠'—'」
  双红先（gate --only L4 FAIL 实录；本仓无 phase lock——phase_paths 映射缺口
  挂账在册）。
- **随批 DB 卫生（跨仓毒化二度在册）**：本仓 dict「折叠展开」+ specialty-tree-nav
  F03 双红定性=lab_test 夹具残留毒化（SP-SMK-001 sort_order=0 零关联排树首 +
  OBJ-PG-T/-CALC 使 objects 113≠111/specialties 10≠9，破种子精确值）——aspnetcore
  harness 8b63a19 改 ON CONFLICT 原子播种后其 gate 运行会复灌父行，本批删残留行
  （FK 子表零子行核实后）恢复 111/9 种子精确态。持久解（harness 收尾自清）挂账
  人裁，见记忆 backend-test-fixture-leftovers-poison-shared-lab-test。
- 兄弟仓同步清单：lab-vue（data-entry 人员列 `||` 同款，本批同节奏）。

### 1.C-4 切换器登录页收口——真默认 nextjs 归一 + 只放登录界面（2026-12-09 人裁五裁定，正典=saasp acb0443/1.A⑯ + lab-nextjs/1.B㉒）

- feat(backend-config): **DEFAULT_BACKEND_KEY="nextjs" 真默认正名**——getActiveBackend
  本就持归一语义（无覆盖/非法 key → envBackend()=nextjs），本批补常量导出并把
  「env 默认档」语义退役（注释与实现统一到 DEFAULT_BACKEND_KEY；镜像 saas-angular
  同名批 be7be0c）。
- feat(backend-switcher): **只放登录界面 + variant 双形态**——AppShell 内页挂载撤
  （app-shell.html sidebarFooter 清空 + app-shell.ts import/imports 撤）；登录页
  补挂 `<app-backend-switcher variant="plain" />`（login-page.html demo 后端行后 +
  login-page.ts import/imports）；variant=input<"sidebar"|"plain">("sidebar")，
  plain=登录页浅卡石板灰字（trigger-plain 类，sidebar 白字在浅底不可读）；下拉
  加宽 panelClass="backend-menu-panel" + styles.css 全局 `.backend-menu-panel
  { min-width: 20rem }`（mat-menu overlay 面板组件样式够不到，saas-angular 同款）。
  未选择时触发按钮恒显真默认 nextjs（getActiveBackend 归一）。
- test: backend-config.spec 新组「1.C-4 真默认 nextjs 归一」4 例（DEFAULT 值 /
  无覆盖归一 localhost:5201 / legacy-nginx 脏 key 归一 / 候选恰七栈无 env 默认档）；
  新建 backend-switcher.spec 4 例（挂载面 fs 断言 AppShell 无+登录页有 / 未选显
  nextjs / variant=plain 类绑定 / panelClass+全局样式在位）。
- **TDD 红证实录**：backend-config.spec L4 `No matching export
  "DEFAULT_BACKEND_KEY"` + 挂载面/variant 红先（本仓 angular 栈无 phase lock
  ——phase_paths 映射缺口挂账在册；红证以 ng test 失败实录为准，L3 不含 spec
  不算红证）。
- 本仓无 ARCHITECTURE.md（历史上从未有），重制指令不适用，随批记档（saas-angular
  同款）。
- 兄弟仓同步清单：saas-react `e5637c8` / saas-vue `8fe8b02` / saas-angular
  `be7be0c` / lab-react `783520b` / lab-vue `458ad4e` 已推；lab-nextjs 待人批
  --force 后提交。

### 1.B⑫ UI 对齐批 batch 3——检测项目/参数页左树导航 + 计算方法「说明」列 Markdown（2026-12-09，正典=lab-nextjs 5897007 → lab-react 9a4324a）

- feat(inspection-capability): **检测对象/检测参数两页左树导航（M06.F02.I01 /
  M06.F03.I01）**——新组件 `SpecialtyObjectTreeComponent`（react
  SpecialtyObjectTree.tsx 1:1 转写，testid tree-node-<code>/tree-count-<code>，
  output 事件=specialtyPick/objectPick，父节点不折叠=导航树全展开）；
  InspectionCapabilityList 接线：树源 effect 三源并行（objects pageSize 10000
  防计数截断 + specialty-object links + parameters 加挂 object-param links，
  软降级失败清空树不拦主列表）；`treeGroups` computed 镜像正典派生（links 优先
  分组 + 实体自带 inspectionSpecialtyCode 兜底；objects 页=专项一级计数=关联
  项目数；parameters 页=两级树叶计数=挂链参数 link 去重、父=叶和、未分类落
  `__unlinked` 兜底组）；点击选中再点=清除、专项点击级联清项目/标准过滤；
  parameters load() 加未分类连通集分支（关联表未覆盖且对象无自带专项字段的
  挂链参数）；grid 240px+自适应栅格、窄屏藏树。
- feat(calculation-method): **列表「备注」→「说明」列 render=Markdown
  （M06.F05.I01）**——翻案 2026-11-18「列表不挂备注列」裁（用户原话「网格列表
  增加说明，即放预览内容」为据，react 正典同列）；新组件
  `MarkdownRemarkComponent`（markdown-it + @vscode/markdown-it-katex，html:false
  禁透传原始 HTML；渲染产物 bypassSecurityTrustHtml 进 [innerHTML]，信任模型同
  react dangerouslySetInnerHTML / vue v-html）；单行 `$$...$$` 预归一多行围栏
  （正典同款规则）；KaTeX CSS 在 styles.css 顶部全局 @import（TS 侧 side-effect
  import CSS 会 TS2882 缺类型声明，且 @import 必须先于其他规则）；编辑弹窗
  label 仍=备注（正典同形）。
- test: 新增 specialty-tree-nav.spec.ts 2 fnTests（M06.F02.I01/F03.I01 真链路
  种子锚——react/vue 用 fixture，angular 无 mock 面，断言全部推导自 shared
  种子：SP01 计数=关联项目数、挂链参数最多项目作叶锚、父=叶和、种子「未分类」
  连通集推导为空则断言不挂）+ calculation-method-remark-column.spec.ts 1
  fnTest（M06.F05.I01 表头 说明 非 备注 + 种子锚 IP-0086 行 .katex/.strut
  内联样式/annotation MathML 三件活着=bypass 免净语义钉住 + 中文判读语保文本）。
  红证据=实现前 3/3 红（2026-12-09 05:41/05:45 两跑）。
- deps: +markdown-it@15 / +@vscode/markdown-it-katex@1.1.2 / +katex@0.19.1
  / +@types/markdown-it（npmmirror）。
- 指纹两条在册：①模板绑定 computed 必须显式 `html()`——不调用时绑定拿到函数
  引用，净化器对字符串化产物剥皮（WARNING: sanitizing HTML stripped some
  content + annotation/MathML 丢失），调用后 bypass 正确生效零警告；
  ②真链路种子 111 项目全有专项归属，「未分类」连通集种子层面推导为空——
  react fixture P0 场景真库不可复现，断言按种子推导翻转（无则断言不挂）。
- 门禁记录：全门 L0-L5 exit 0（2026-12-09 第 3 次整门收官）。**整门 L4 间歇假红
  两次在册**（06:02/06:15 两跑 87s 红，单跑 ng test 164/164 恒绿、L4-only 单门
  绿、零代码变更复跑整门绿；失败输出被 gate.json 4000 字截断无法归因具体用例
  ——「负载假红，先隔离复跑再定性」指纹同族，挂账观察）；无 phase-lock 注记
  （angular 不在 phase_paths 映射，写 spec 不入红，映射补录挂账人裁）。

### 1.B⑫ UI 对齐批 batch 1+2——码表页去 hint + 左树两级化（2026-12-09，正典=lab-nextjs 5897007 → lab-react 9a4324a）

- fix(dicts): **batch 1 码表四页去开发期 hint**——brands/grades/models/specifications
  四页模板移除 `hint="InspectionXxx 实体码表，按检测项目过滤；拖拽调整顺序"` 文案
  （react 正典无此文案）；spec 新增 describe「码表页不渲染开发期 hint 文案」4 例
  （真链路挂载 → waitFor 标题渲染 → body textContent 不含「实体码表」）。
  红证据=2026-12-08 17/17 全绿前 4 例红（hint 仍在模板时实红）。
- fix(dicts): **batch 2 码表左树两级化（M04.F09，CategoryDictListComponent）**——
  ①三源加载 `loadObjects()`：objects(pageSize 200) + specialties(pageSize 200) +
  specialty-object links 并行 Promise.all，`listSafe()` 软降级包装（catch → {items:[]}，
  容 useValue mock 同步 throw）；②`fetchCounts()` 按检测项目分组计数（page:1 不带
  pageSize——rules catalog LIMIT/OFFSET 真切片纪律），保存/删除后随 load 重拉；
  ③`groups` computed 两级树模型：links 优先分组 + 实体 inspectionSpecialtyCode
  字段兜底 + 未分组归尾；④折叠交互 `expanded` signal（null=全展开）+ ▾/▸ 指示；
  ⑤模板 aside 两级树（tree-node-<code>/tree-count-<code> testid，叶缩进 pl-1.5rem）；
  ⑥顺带镜像：新建/编辑弹窗宽 30rem→768px（1.B⑫ 正典同批）、备注 input→textarea
  rows=4（react 正典同形状）。
- test(dicts): 新增 describe「M04 码表左树两级化」4 fnTests（M04.F09.I01 ×3 +
  M04.F06.I02 ×1）：叶计数=种子牌号条目数（SEED 锚）、叶子点击切行集、折叠/展开
  恒等、弹窗宽=`.cdk-overlay-pane` inline style 768px（jsdom 无布局引擎——
  MatDialog width 落 overlay pane 不落 surface，clientWidth 恒 0）+ textarea rows=4。
  21/21 全绿（含既有 13 例真链路回归过两级树）。
- 已知 GAP（记档不镜像）：react/vue 有「386 行 grades 不切片」mock 钉，angular
  真链路种子 386 行 grades 超阈值场景不可 mock 复现，不镜像（真链路无 mock 面）。
- 门禁记录：全门 L0-L5 exit 0（2026-12-09T04:15）；无 phase-lock 注记（angular 不在
  phase_paths 映射，写 spec 不入红，映射补录挂账人裁——angular-stack-ledger 在册）。

### ④批 树文落盘收官——61 行 function-tree.md 镜像回正（2026-12-08，正典=lab-react API-face 行文）

- docs(tree): `docs/functions/function-tree.md` 61 行落盘（A 类 52 + B 类 9，恰
  61 insertions/61 deletions 回验）——名称/说明列换 react 正典行文，ID 列全部原样
  保留；走 `tree_change.py --approve` 一次性令牌正门写入（sha 70f3a5f3f055456c
  绑定，写后焚账，提案归档 .state/tree-change.applied.json）。
  C 类三行（M01.F05.I04/M03.F09.I02/M05.F01.I01）不镜像待人裁，树文维持原文。
  坑在册：产物生成走确定性脚本（`_work/gen-tree-apply-4.py`，_work 不入库），
  首版列序错位（cols[1] 冲掉 ID 列）被 Read 回验拦下，修正后落盘。

### ④批 树行文分歧处置——B 类锚位重排三模块（2026-12-07，正典=lab-react fc6c504 API-face 行文；树镜像提案待人工 --approve）

- fix(reports): **B1 报告阶段四页锚位重排（M03.F05-F08，b209d51 receipts 锚位重排先例）**——
  ReportPhasePage `i02DataFn` 拆 `viewDataFn`（委托书编号链接=查看详情面=I02）+
  `actionDataFn`（批次提交钮，F05=I07 / F06=F07=F08=I05；此前提交钮错挂 I02、
  act 语义 ID 无锚、查看链接无锚）；review/approve/issue/archive 四 wrapper 传参
  翻新；spec 12 例（链接 attr 全量断言 getAllByRole("link") + 按钮钮 attr）。
  红证据=gate L4 FAIL 2026-12-07T17:38:04 落 .state/red.json。
- fix(inspection-capability): **B2 技术要求列表锚位归位（M06.F06）**——新建钮 I02→I03、
  编辑钮 I02→I04、弹窗保存钮补 I02（react 正典 TechnicalRequirementList 278/338/350/527 行）；
  spec 翻 attr 实证断言（mat-button 文本在内层 wrapper span → getByRole("button") 取钮）。
  红证据=2026-12-07T17:43:15。
- fix(dicts): **B3 码表四页 wrapper editDataFn 归位（M04.F06-F09）**——models/
  specifications/grades/brands 四 wrapper editDataFn I02→I03（react 四页同形
  create=I02/edit=I03/delete=I04；此前「新建/编辑合一挂 I02」）；新用例直测
  wrapper→子组件 input 接线（renderDict 不经 wrapper 覆盖不到此漂移面）。
  红证据=2026-12-07T17:47:41。
- test: B3 批测试指纹两条在册——①configureTestingModule 须在循环外只配一次
  （循环内二次触发「test module already instantiated」）；②**EmptyError unhandled
  rejection 逃逸链**：真链路 providers 下组件 init 在途 firstValueFrom 流被
  TestBed 复位/fixture.destroy() 掐成空序列，loadObjects（try/finally 无 catch）
  放 EmptyError 逃逸、把 L4 整门拖红且错误被归到后续 receipts-list.spec.ts 名下
  （两轮实锤）——根修=该用例改 fake 数据服务 of({items: []}) 立即发射落定，不发真 HTTP。
- 树行文（A 类 55 ID + B 类树行随批）：`docs/functions/function-tree.md` **本批未动**——
  61 行 name/notes 镜像提案已备（.state/tree-change.json 61 条变更 approved:false
  reason=REQ-2026-031，--report 校验过；产物 _work/angular-function-tree.new.md
  确定性生成回验过），mirror 免批通道对已上线行文变更一律拒绝，**待人工
  `python scripts/tree_change.py -p lab-management-system-angular --approve` 后单次 Edit 落盘**。
- C 类五项挂账（不执行待人裁）：M01.F05.I04 refresh token 新功能+登出钮锚位连带 /
  M03.F09.I02 angular live 时间线 vs react 废弃标记真冲突 / M05.F01.I01 nextjs 废弃
  vs react live vs angular 已上线三态矛盾 / 三态过滤器五行 UI 缺失（M03.F02+F05-F08
  的 I04，状态列建议回退开发中）/ M06.F09/F10 angular 落后候选后续镜像批。
- 门禁：B1/B2/B3 各模块独立 TDD 红先绿后，全门 L0-L5 exit 0×3（B3 四跑——首跑 L1
  prettier 格式、二三跑 EmptyError 逃逸、四跑绿收官）；phase 已翻 green。

### 后端切换器七栈扩容批（2026-12-07，镜像 lab-react 3f3c9fe 正典；同族镜像=saas-angular 9a7b71d）

- feat(api): **后端切换器三→七栈扩容（2026-12-07 人裁批，待人裁清单③收官仓）**——
  BackendMode 三栈 union 扩七栈（+rails/:5206 +fastapi/:5207 +laravel/:5210
  +go/:5211，dev 端口 SSOT=multi-repo-family.md §6 5200 段）；prod 表
  PROD_BASE_URLS 三栈 Record 改形 KNOWN_BACKENDS 派生域名表
  `https://lab-<stack>.xiangru.uk`；新增 `knownBackendsFor(isProd)` 纯函数选表
  （react 3f3c9fe 正典形状）+ `SELECTABLE_BACKENDS` 模块装载定格消费项
  （saas-angular 同款）；override 校验改 `mode in BACKEND_LABELS`（注册表外
  mode 仍 throw）；getActiveBackend override 命中改按构建选表——prod 构建下
  override 也生效且落域名表（此前「prod 构建下 override 不生效」收窄随扩容批
  废止，react 3f3c9fe 同批裁定）。不入列挂账：kotlin/ktor（5209 契约缺面）、
  django（5213 未进 deploy 链）、rules（5214 五域服务非整站后端）、print
  （5215 独立渲染器无家族登录端点）。
- feat(switcher): BackendSwitcher 数据源 KNOWN_BACKENDS → SELECTABLE_BACKENDS
  （按构建形态选表；菜单/标签/刷新语义不变，prod 构建菜单直接展示 prod 域名）。
- 注记：**独立服务面并存**——getRulesApiUrl（rules 五域微服务）/getPrintApiUrl
  （print 渲染器，本仓上一批 fc6c504 刚落）/getSaasBaseUrl（IdP 展示地址）三面
  不进切换器注册表，IS_PROD_BUILD 分流函数与注册表正交并存互不吞并，spec 第
  6 例钉 print 独立面不被注册表吞。
- test(api): backend-config.spec.ts 6 例 TDD（红证据=gate L4 FAIL
  2026-12-07T17:20:20+0800 落盘 .state/red.json → 绿 6 passed）：dev 表七栈
  顺序与端口 SSOT / prod 表域名形状 / isProd 纯函数选表 / 不入列四栈缺席断言 /
  print 独立面不被注册表吞。全门 L0-L5 exit 0（本批收官补记）。

### print 渲染服务 SPA 直连移植批（2026-12-07，镜像 lab-react fc6c504；print 仓 CORS 同批 e742dfa）

- feat(preview): **docx 兜底退役 + print 渲染服务 SPA 直连移植批（镜像 lab-react
  fc6c504 正典；print 仓 8a63d0d CORS 白名单放行本仓 dev/prod origin，
  deploy 侧存量 reconcile 正典=lab-nextjs 30cdb3d，print 仓同批 e742dfa）**——
  ReportPreviewModal 重写为 print 直连唯一路径（三步链 GET /api/print/templates
  反查 templateCode（basename 全等）→ GET /templates/{code}/schema fieldKeys →
  POST /render {templateCode,fields} → PDF blob；仅 URL 前缀换
  `getPrintApiUrl()`（backend-config.ts 新增，IS_PROD_BUILD 分流
  `https://lab-print.xiangru.uk` / dev `http://localhost:5215`——angular 无
  VITE_* 注入点，react 的 env 四件改形按仓内现状对齐为 backend-config 常量分流，
  语义等价偏差已注记）；错误面：5xx/不可达=「打印服务不可达」、print 语义
  {code,message} 原样上浮、登记面外（PDF_TEMPLATES 或 print manifest 任一不含）
  显式「模板未登记」禁前缀推导（ADR-0019 同款 fail-fast 口径）；Bearer JWT 直连
  透传（localStorage `lab.accessToken` 与 orval config 同源）；打印=打印专用
  iframe contentWindow.print（pdfUrl 未就绪早退、contentWindow 缺失 console.error
  不降级 window.print）；iframe blob: URL 绑定经 DomSanitizer
  bypassSecurityTrustResourceUrl 信任（Angular 安全语义特有环节，react 无此步；
  raw URL 留 signal 供 revoke/打印判定）。docx 删件 ×89（public/templates 全目录
  59 = 30 docx + 29 inject.json + src/data/templates docx ×30；src inject.json
  ×29 保留照 react 正典）；docx-preview/docxtemplater/pizzip 依赖三件出；
  orval regen 产 print/calc/report-name-interfaces SDK（API 面只认生成物，
  regen 后 `prettier --write "src/api/endpoints/**/*"` 收敛格式噪声——orval
  原始输出未过 prettier）；manifests.ts 整文件对齐 react post-commit 版
  （PDF_TEMPLATES 30 项回放 + 68 格陈旧欠账 repoint + 随批 bonus 收 110 死源
  repoint ×6 格——react 后续 110 repoint 批未单回放 angular，本批整文件复制
  一次对齐，向 shared 单源收敛）；report-template-data.ts 摘
  ensureAllDocxTags/ensureAllDocxTagsFromBuffer、新增
  resolveTemplateCode（react 同款）；receipt-detail.ts 两处 docx 渲染链注释改
  print 直连措辞。
- feat(contract): **shared 契约漂移收口随批（angular 欠 react b90189f 批，regen
  反映 shared 413cb67 后契约，消费面镜像 react 收敛做法）**——
  `requirementCode` 退役（ADR-0056）：ParamCardPatch 摘 requirementCode、
  DefaultParamCard/StrengthCardBase 落库只上报 requirement 文本、回显按
  requirementLabel 标签反查 option（strength-card-base 初始化
  byLabel 反查 + default-param-card selectedReqKey computed）；
  `Sample.age/curingCondition` 退役：assembleConcreteReport 改 `s.ext?.["age"]` /
  `s.ext?.["curingCondition"]`（react 同款）；`CalculationMethod.specimenCount`
  摘除：calculation-method-list 表格列/表单试件数量输入/EMPTY_FORM/编辑回填/
  save payload 五处摘除（react 同款）；`ParamInterface.componentPath/isOfficial/
sortOrder` 摘除：param-interface-list 表格列改 编码/名称/版本、弹窗表单改
  code+name+description+config JSON（textarea + parseConfig：空串不传/非 JSON
  对象报错，react 逐字镜像）；`InspectionParameter` 四字段
  （rawName/canonicalName/methodText/aliases）退役消费面收敛 10 处模板面
  （canonicalName||name→name ×9 卡片 + data-entry.ts）+ 提交面 1 处
  （inspection-capability-list createParameter 摘 rawName/canonicalName 两键）
  - spec fixture ×6（cement-strength/concrete-cards/particle-gradation/
    rebar-mech/rebar-welding/soil-cards 删 fixture 行）；ExtFieldDef 退役：
    sample-ext-fields-modal 本地 `ExtFieldDefLike`、report-name-list extFields
    面退役（textarea/payload/断言，react b90189f 消费态镜像）；cement-strength
    spec 断言按新契约形状改写（requirement 文本 `≥ 17` + fixture 摘 tenantId）。
- test(preview): **新测试 report-preview-modal.spec.ts 8 例（镜像 react
  pdfPreviewModal.dom.test.tsx 成 Angular spec 形，fnTest 挂 M03.F09.I03，
  全离线）**——SamplesService/TestRecordsService useValue stub +
  `vi.stubGlobal` fetch 按 `http://localhost:5215` 前缀分流三端点 +
  `vi.hoisted`+`vi.mock` generated JSON 实现报告名称主数据逐用例可写（react 走
  SDK 装载、angular 为构建期静态 import——语义等价偏差已注记文件头）；
  URL.createObjectURL/revokeObjectURL beforeAll mock；覆盖 三步链 happy path/
  5xx 不可达红条/语义 message 上浮/登记面外「模板未登记」/无 PDF_TEMPLATES
  命中同语义/打印分流 iframe/关闭 revoke。红-first 经 phase lock（写测试入红→
  gate --only L4 红证落 `.state/red.json`→`phase.py --to green`→实现落位；
  angular 栈不在 phase_paths 映射 hook 不拦，纪律照走——映射补录挂账在案）。
  **正式门 5 假红根修回放（2026-12-07，探针三面取证）**：首版 8 例中 5 例假红，
  根因①=JSON 模块 vi.mock 不生效（JSON 模块绕过 vitest mock 注册表——探针实锤
  alias 导入返回真 JSON 非 live 数组；且组件 RN→templatePath 索引是模块作用域
  Object.fromEntries 快照，逐用例改数组本就到不了 pickTemplateUrl/
  registeredBasename）→ 组件改出 `loadReportNameTemplates` 装载缝（生产装载
  generated JSON 一次，测试逐用例重装载——镜像 react initReportTemplateData
  运行时装载语义，react 是 SDK 运行时取数本就可逐用例覆写）；run 的 extFields
  查询同缝改读仓行集；根因②=zoneless TestBed 下 effect cleanup 四面不冲洗
  （重跑/destroy/TestBed.tick/whenStable 探针全空）→ 销毁面 revoke 改挂
  `DestroyRef.onDestroy`（探针实证同步可靠；effect cleanup 保留作重跑面语义）。
  修后 8/8 绿。
  **同步清单**：print 仓同批 e742dfa（deploy 脚本三处 + .env.example/.env.test
  - CHANGELOG）；react/nextjs 只读未触碰。

### prod 部署链新建批（2026-12-06 人裁：angular X15 进 deploy 链，saas-angular 同款形状）

- chore(deploy 链五件套+模板)：Dockerfile（node:24-alpine builder `npm run build`
  → nginx:alpine 静态容器 :80；无 gen:shared 前置——orval 生成物已提交 build
  自包含；无 VITE_* 烘焙——prod 后端地址=backend-config.ts prod 域名表常量，
  默认 nextjs）+ nginx.conf（SPA try_files fallback + 静态资源 immutable 7d +
  index.html no-cache）+ .dockerignore（node_modules/dist/.angular/Claude 面，
  镜像 context 干净）+ `.github/workflows/ci.yml`（test job=L1-L4 对齐
  stack.json `npx --no --` 形状，L4 真链路 lab-react 同款基座：ephemeral PG
  lab_p2_test + shared/msw/nextjs/rules 四 sibling + migrate/seed shared
  scripts + Warm dev routes 冷编译预热 + rules :5214 活体前置；deploy job=
  tag 触发 needs:test，双镜像 latest+tag，NGINX_* vars 转发）+
  `deploy/lab-management-system-angular.sh`（host 127.0.0.1:5212 /
  lab-angular.xiangru.uk，cert 归一化 sed 先于 domain 通配——2026-09-03 事故
  纪律；vhost 模板每次 master 重拉）+ `deploy/nginx-vps.conf.example` +
  `deploy/setup-vps.sh`（sudoers nginx 白名单 + deploy 用户自举）。前置件：
  lab-nextjs .env.production + deploy 脚本三处 CORS 白名单补 lab-angular
  origin（append_if_missing 初值 + origin 级 reconcile；reconcile 随下次
  nextjs deploy 生效）；lab-rules deploy 脚本 bootstrap/reconcile 两处补
  lab-angular prod origin（angular 浏览器直连 rules 面）。GitHub Secrets 5 件
  首配待灌（DOCKER×2/VPS×3，值与家族仓同源）。
- fix(deps): **@angular/animations 锁漂移 22.2.0→22.2.4（首推 CI ERESOLVE 根修，
  与 harness-snake @types/node 26→24 同族首推锁漂移坑）**——lockfile 里
  animations@22.2.0 的 peer 要求 core 精确 22.2.0，而树里 core 已 ^22.2.0 解析
  到 22.2.4 → CI `npm ci`（npm 11 strict peer）ERESOLVE 拒装（2026-12-07 首推
  run 16:08Z 实录）。修法=animations 钉 exact 22.2.4（saas-angular 正典同值；
  -E 精确钉防 ^ 浮到 22.3.0——22.3.0 peer 反要求 core 22.3.0 会二次爆）。
  本地 `npm ci` exit 0 复证（754 packages）。**坑注记**：本机修 lock 期间
  `npm ci` 两度 EPERM unlink esbuild.exe 腰斩 node_modules——esbuild 进程被
  在跑的 vitest/ng test 握锁，npm ci 先删后装、删完才撞锁；杀净本仓目录下
  esbuild/node 残留后一次过。修复批 node_modules 动过 → 全门重跑覆盖。

- feat(receipts): REQ-2026-043 锚位重排镜像批（镜像 vue a7e6c46 / react c95521e / nextjs 正典，2026-12-05 人裁批；本批执行依据=用户「挂账按推荐修复」）。接样页四锚错位挂法归位语义正主：新建=I03（创建接口）、编辑=I04（更新接口）、删除=I05（删除接口）、三态过滤器挂 I11（新树行，镜像 shared 146 行免批通道）；提交按钮退役旧 I04 假锚（act 端点 M03.F01.I08 页面级消费不挂页面锚，peers 同形）；表单弹窗保存按钮退役旧 I02 假锚（提交面=I03/I04 已由新建/编辑锚承载）。任务分配页取消任务按钮回活（M03.F02.I03，data-fn + @entry，已安排行才渲染，PUT /api/receipts/{id}/task assigneeName='' 清空，失败走页内 error 条可重试——vue alert 语义的 angular 惯用形）；人员列占位 `??`→`||`（清空后服务端回空串非 null，nullish 合并不显示「待安排」——vue 正典「空串非 nullish」陷阱注记的 angular 形）；安排弹窗保存 data-fn=I02 保留（客户端视角 anchor，树行归位正典废弃语义）。测试面三件：receipts-list.spec ID 翻转（I02→I03 新建 / I03→I05 删除 / 提交转普通 it 工程设施）、receipts-list.anchors.spec 新增（源级守卫 4 例，镜像 vue receiptsListAnchors.dom.test.ts，import.meta.url 免 cwd 依赖）、task-assignment-list.spec 取消任务真链路（TEST 行 WS-TEST-T9 承载：建→提交→安排→取消→行回待安排+DB 真值收尾，beforeEach 残行清扫+afterEach 回收）。树三提案（I11 mirror --apply 免批；F01.I02/I03/I04 与 F02.I02/I03 --approve，依据在案）+ 守卫 3 红/取消 1 红取证后转绿。
- feat(rules): rules 域直连镜像批（镜像 react bc68603，收口 2026-11-24 起在册 L4 红 ×6 文件 15 例）——src/api/rules-dispatch.ts 新增（与 nextjs/react 逐字对齐：RULES_DOMAIN_PREFIXES 10 前缀尾斜杠锁边界，/api/inspection 的 objects/specialties/links/object-* 仍归 nextjs）；backend-config getRulesApiUrl（dev localhost:5214 / prod lab-rules.xiangru.uk，IS_PROD_BUILD 判，getSaasBaseUrl 同款——angular 无构建期 env 注入点）；apiBaseUrlInterceptor 同一 SSOT 分流（orval 生成物全走相对路径+HttpClient，functional interceptor 是唯一接线点）；tests/global-setup 步骤 2.5 rules 5214 活体探活缺则 detached spawn（PID 落档，120s fail-fast）；CategoryDictList fetchSeq 过期响应守卫（落后响应含 finally loading 一律丢弃——默认选中与点击选中并发乱序，旧响应后到冲回新行，brands 种子穿透实锤）。前置件：rules 仓 LAB_CORS_ALLOWED_ORIGINS 补本仓 dev origin :5212（.env.example 同批）。L4 129/129 全绿（码表 spec 12 例 260s→3.2s），全门 L0-L5 exit 0。
- fix(tests): 库身份探针 contracts INSERT 撞 timestamptz 修复——2026-11-10 ADR-0055 drizzle re-baseline 后 created_at/updated_at 为 timestamptz NOT NULL，2026-11-01 写入的探针空串 `''` 直插必 22007（L4 在册红自 11-10 起挂约一个月，2026-12-03 树镜像批跑 gate 定性后随批修复：两列省略走 DEFAULT now()）。全量 L4 绿随 rules 域直连镜像批（上一条）收口落定。
- docs(tree): 树镜像 react 正典逐行补齐 66 行（REQ-2026-031 全功能同步批，M06.F09 锚 REQ-2026-042 / M06.F10 锚 REQ-2026-043）——ID 全集机器 diff 对齐 react（common=197 / react-only=0）；含 I13 半角括号、I07 `404 404` 复字两处随令牌搭车修正（披露）；M04.F06/F07/F08.I03 三处误植（槽位误放 react I04 删除行文）经人批提案归位 react 正典「更新」行（2026-12-03 --approve 已应用，verify-rows 复验 line-mismatch 回落 86 基线）。挂账：86 处既有行文分歧（angular UI-face 自写 vs react API-face 镜像）与人裁清单另报。
- chore(rename): 系统显示名统一（suite 全家族批）——「实验室管理系统」→「建筑工程实验室管理系统」；「身份平台」名称位（标题/品牌/包描述/UI 标签）→「SaaS 多租户多应用身份平台」，行文短称保留。同批兄弟仓同节奏提交。
