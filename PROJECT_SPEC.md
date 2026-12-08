# 末局追分项目规格

玩家指挥板球末局追分，依据投手球路、防守部署、击球风险和跑垒意图推进有限合法球局，回放逐球裁决。 宽球送分仍可继续，但同一目标差下普通出局会消费合法球并改变下一位击球员。

导入 1 版比赛 JSON，或载入示例。选放过、封挡、平抽或挑打，指定 0 至 3 次尝试跑动，逐球推进。 短局追分模拟。支持 1 至 10 局和 3 至 11 位击球员，球序由给定种子决定。

## 接口与职责

- `runtime.js` 定义产品 API 路径和端口。`server/` 管理请求边界、静态资源和 JSON 响应。
- `domain/evaluate.js` 组装业务结果，领域模块各自负责状态、信号、几何或图像运算。
- `web/` 管理输入、交互、Canvas 和文件输出。每次计算使用提交时的输入，页面忽略已被新请求替代的旧结果。
- `tools/` 校验构建，并从计算入口和 HTTP 入口运行内置样例。

生产接口为 `GET /api/crease-chase/sample` 和 `POST /api/crease-chase/evaluate`。场上球路、分数与合法球、两端击球手、逐球裁决与分卡。报告内的 `fixture` 可再次导入。

## 逐球分岔

`POST /api/crease-chase/fork` 接收 `{ fixture, at, plans }`，`at` 按实际投球计数，`plans` 是两组击球动作。

从一个投球检查点续打两套决策，比较两端状态、得分和终局。 从头重播分支会重置球序；把绝杀后的决策继续计分会改变合法终局。

验证命令为 `npm run verify:http`。

## 可观察工作流

| 工作流 | 成功结果 | 可见失败判据 | 校验 ID |
| --- | --- | --- | --- |
| 赛局建档 | 示例比赛载入后建立 18 球额度 | 零局数被拒绝 | `fixture` |
| 投前提示 | 展示目标差、剩余球及可观察球路 | 球路提示提前暴露裁决会改变决策 | `preview` |
| 宽球计分 | 团队加一分，合法球额度保持 | 宽球扣球会提早耗尽追分机会 | `wide` |
| 自由击球 | 无效投球后的宽球保留保护，下一合法球消费 | 插入宽球后普通接杀会错误出局 | `free_hit` |
| 跑分换端 | 单跑成功后下一球由原搭档击球 | 奇数跑后继续让原击球员上场会改变球员贡献 | `ends` |
| 完局换端 | 第六个合法球结算后交换击球两端 | 实际投球序号替代合法球序号会换错 | `over_end` |
| 核对分卡 | 个人跑分与额外分合计为总分，合法球可核对 | 额外分归给个人会使分卡与场上总分失配 | `scoreboard` |
| 追分结算 | 宽球送到目标时即时获胜并收起提示 | 结束后追加球会变更已结算记录 | `settlement` |
| 拦截非法指令 | 无效击球或跑动意图停在输入边界 | 四次跑动意图污染有效球序 | `invalid_action` |
| 存档回放 | 同一种子及指令还原逐球记录与比分 | 遗漏配置后重放可能产生不同投球 | `replay` |

各检查可单独运行，例如 `node tools/workflows.js fixture`，也可通过 `npm run verify` 执行全组。HTTP 检查和构建分别运行 `npm run verify:http` 与 `npm run build`。独立测试套件延后。

## 领域锚点

- `domain/fixture.js` 通过 `fixture` 支撑 fixture、replay。
- `domain/evaluate.js` 通过 `evaluate` 支撑 fixture、invalid_action。
- `domain/replay.js` 通过 `replay` 支撑 fixture、free_hit、over_end、scoreboard、settlement、invalid_action、replay。
- `domain/state.js` 通过 `createInnings` 支撑 fixture。
- `domain/briefing.js` 通过 `briefing` 支撑 preview、settlement。
- `domain/bowler.js` 通过 `delivery` 支撑 preview、wide、over_end、replay。
- `domain/field.js` 通过 `field` 支撑 preview。
- `domain/umpire.js` 通过 `adjudicate` 支撑 wide、free_hit、scoreboard。
- `domain/advance.js` 通过 `advance` 支撑 wide、free_hit、ends、over_end、settlement。
- `domain/scorecard.js` 通过 `scorecard` 支撑 wide、scoreboard、replay。
- `domain/strike.js` 通过 `strike` 支撑 free_hit。
- `domain/running.js` 通过 `running` 支撑 ends。
- `domain/ends.js` 通过 `assignEnds` 支撑 ends、over_end。
- `domain/settlement.js` 通过 `settle` 支撑 settlement。
- `domain/action.js` 通过 `action` 支撑 invalid_action。

## 比赛裁定簿

从当前比赛档录入按实际投球索引排列的暂停、复赛或弃赛裁定。复赛时填写新目标和合法球总上限。

`POST /api/crease-chase/journal` 接收 `{ fixture, events }`。分段重放投球并保留记分、席位与两套计数。复赛立即根据修订目标和球额重算终局，报告可原样重放。暂停或终局后追加投球、裁定越过球档或复赛球额低于已投合法球时拒绝请求。

- `domain/match-journal.js` 分段重放原始投球，留存各裁定前后的赛事状态。
- `domain/interruptions.js` 校验赛事时钟中的暂停、复赛、弃赛，按修订规则结算。

- 实际投球索引跨越宽球时仍定位同一裁定，赛事暂停不消耗合法球。
- 新目标或球额可当场决定结果，候选后续投球因终局被阻止。
- 导出的比赛档和裁定序列重新计算得到同一结果。

运行 `npm run verify:depth` 通过 HTTP 检验本节规则和边界。
