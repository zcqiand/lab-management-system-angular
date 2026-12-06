# CHANGELOG

格式参照 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [Unreleased]

- feat(rules): rules 域直连镜像批（镜像 react bc68603，收口 2026-11-24 起在册 L4 红 ×6 文件 15 例）——src/api/rules-dispatch.ts 新增（与 nextjs/react 逐字对齐：RULES_DOMAIN_PREFIXES 10 前缀尾斜杠锁边界，/api/inspection 的 objects/specialties/links/object-* 仍归 nextjs）；backend-config getRulesApiUrl（dev localhost:5214 / prod lab-rules.xiangru.uk，IS_PROD_BUILD 判，getSaasBaseUrl 同款——angular 无构建期 env 注入点）；apiBaseUrlInterceptor 同一 SSOT 分流（orval 生成物全走相对路径+HttpClient，functional interceptor 是唯一接线点）；tests/global-setup 步骤 2.5 rules 5214 活体探活缺则 detached spawn（PID 落档，120s fail-fast）；CategoryDictList fetchSeq 过期响应守卫（落后响应含 finally loading 一律丢弃——默认选中与点击选中并发乱序，旧响应后到冲回新行，brands 种子穿透实锤）。前置件：rules 仓 LAB_CORS_ALLOWED_ORIGINS 补本仓 dev origin :5212（.env.example 同批）。L4 129/129 全绿（码表 spec 12 例 260s→3.2s），全门 L0-L5 exit 0。
- fix(tests): 库身份探针 contracts INSERT 撞 timestamptz 修复——2026-11-10 ADR-0055 drizzle re-baseline 后 created_at/updated_at 为 timestamptz NOT NULL，2026-11-01 写入的探针空串 `''` 直插必 22007（L4 在册红自 11-10 起挂约一个月，2026-12-03 树镜像批跑 gate 定性后随批修复：两列省略走 DEFAULT now()）。全量 L4 绿随 rules 域直连镜像批（上一条）收口落定。
- docs(tree): 树镜像 react 正典逐行补齐 66 行（REQ-2026-031 全功能同步批，M06.F09 锚 REQ-2026-042 / M06.F10 锚 REQ-2026-043）——ID 全集机器 diff 对齐 react（common=197 / react-only=0）；含 I13 半角括号、I07 `404 404` 复字两处随令牌搭车修正（披露）；M04.F06/F07/F08.I03 三处误植（槽位误放 react I04 删除行文）经人批提案归位 react 正典「更新」行（2026-12-03 --approve 已应用，verify-rows 复验 line-mismatch 回落 86 基线）。挂账：86 处既有行文分歧（angular UI-face 自写 vs react API-face 镜像）与人裁清单另报。
- chore(rename): 系统显示名统一（suite 全家族批）——「实验室管理系统」→「建筑工程实验室管理系统」；「身份平台」名称位（标题/品牌/包描述/UI 标签）→「SaaS 多租户多应用身份平台」，行文短称保留。同批兄弟仓同节奏提交。
