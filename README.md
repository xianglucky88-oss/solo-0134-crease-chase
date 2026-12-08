# 末局追分

玩家指挥板球末局追分，依据投手球路、防守部署、击球风险和跑垒意图推进有限合法球局，回放逐球裁决。

## 运行

需要 Linux 上的 Node.js 22 或更高版本。前端使用浏览器原生 HTML、CSS、JavaScript 和 Canvas，服务端使用 Node.js 标准库。安装好运行时即可执行下列命令。

```sh
npm run build
npm start
```

在浏览器打开 `http://127.0.0.1:4134`。服务默认绑定回环地址，开发时可通过 `HOST` 和 `PORT` 环境变量调整。

## 操作

导入 1 版比赛 JSON，或载入示例。选放过、封挡、平抽或挑打，指定 0 至 3 次尝试跑动，逐球推进。

产物包括场上球路、分数与合法球、两端击球手、逐球裁决与分卡。报告内的 `fixture` 可再次导入。

短局追分模拟。支持 1 至 10 局和 3 至 11 位击球员，球序由给定种子决定。

- `GET /api/crease-chase/sample` 返回可直接编辑和重算的示例 JSON。
- `POST /api/crease-chase/evaluate` 接收 `Content-Type: application/json` 的版本 1 输入，返回领域报告。
- 请求正文最大 4 MiB。格式错误返回 400，业务输入不合法返回 422，超过正文大小返回 413。

## 逐球分岔

在逐球分岔中填保留的投球数，再填两套最多 12 球的方案。每球写成 `drive:1` 一类的格式。原比赛档保留，终局后的方案指令计作未使用。

`POST /api/crease-chase/fork` 接收 `{ fixture, at, plans }`，`at` 按实际投球计数，`plans` 是两组击球动作。

## 比赛裁定簿

从当前比赛档录入按实际投球索引排列的暂停、复赛或弃赛裁定。复赛时填写新目标和合法球总上限。

`POST /api/crease-chase/journal` 接收 `{ fixture, events }`。分段重放投球并保留记分、席位与两套计数。复赛立即根据修订目标和球额重算终局，报告可原样重放。暂停或终局后追加投球、裁定越过球档或复赛球额低于已投合法球时拒绝请求。

## 验证

```sh
npm run build
npm run verify
npm run verify:http
npm run verify:depth
```

构建命令校验源码语法并加载服务，工作流命令验证内置示例和输入边界，HTTP 检查从本地服务验证页面、资源、样例、计算和错误响应。独立测试套件延后。详见 [项目规格](PROJECT_SPEC.md)。
