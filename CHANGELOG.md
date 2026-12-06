# CHANGELOG

格式参照 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [Unreleased]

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
