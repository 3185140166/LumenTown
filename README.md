# 星灯小镇 · Lumen Town

私人浏览器像素小镇。原生 Canvas + 无依赖 Worker ESM + D1。
- 世界规则和任务由服务端控制，D1 以 ChatGPT 站点用户标识隔离存档。
- 大模型通过 SiliconFlow OpenAI-compatible Chat Completions 接口，在一次调用中为所有居民产生独立行动计划；严格验证行动和地点，每步沿合法路径最多走五格，在途目标持久化；步末实际距离不超过两格且非休息居民可在同一批量响应中产生两句自主聊天（每步最多一组，双方三轮冷却）；规则模式支持零成本交流并记入双方记忆。模型不能直接更改金币、任务、真实世界或外部工具。
- 玩家主动聊天时检索该居民的事件记忆、最近对话与任务状态，再进行模型调用。记忆是有界结构化事件记录，尚未采用向量数据库或动态嵌入。
- 自动生活开启后每 45 秒运行一次 AI 决策，规则模式每 7 秒；关闭或隐藏网页即停止新增调用。模型每日按 UTC 计 24 次请求上限（含失败请求），每轮输出至多 1000 tokens，对话至多 240 tokens；API 费用由服务提供商计费。
- 地图、居民插画像素艺术由项目代码绘制；无第三方人物精灵、音频、品牌资产或外部音乐。

## 项目结构
- `src/world.js`：地图、居民、角色关系、任务、记忆、行动校验。
- `src/server.js`：D1 读写、请求修订控制、模型调用、每用户用量限制。
- `src/index.html` 与 `src/client.js`：界面、Canvas 绘制、自动生活、移动与互动。
- `drizzle/0000_town.sql`：部署前执行的有序 SQL 迁移。
- `scripts/assemble.mjs`：将资源组合为 Worker ESM；`worker/index.js` 为生成后的源码，勿手动编辑。
- `test/world.test.mjs`：本地 SQLite 模拟 D1、世界逻辑及模型接口测试。
- `scripts/live-model-test.mjs`：仅通过不回显终端 stdin 输入密钥进行真实模型测试，不将密钥落盘。
- 使用 Sites 私人站点的认证，运行时密钥通过平台配置。

## 本地预览
Node 24+。执行 `npm run build`、`npm test`、`npm run dev`。本地开发环境使用内存 SQLite 和本地模拟身份，仅支持规则模式，不含密钥。正式 Site 使用 D1 并验证用户身份。
配置名：`LLM_PROVIDER`、`LLM_ENDPOINT`、`LLM_MODEL`、`LLM_API_KEY`（secret）。勿把真实密钥写入源代码、日志或前端。

维护测试：每轮必要时最多 3 次真实 API 请求，同一日累计最多 6 次（含失败尝试），单独记录调用及 token；没有可靠跨轮计数和安全密钥路径时仅做离线测试。
