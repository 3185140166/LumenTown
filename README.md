# 🏡 星灯小镇 · LumenTown

**一个由 AI 居民自主生活、玩家共同探索，并可在野外冒险成长的中文像素小镇。**

An open-source AI-powered pixel town where residents live, work, socialise, remember events, and meet online travellers.

[在线试玩](https://lumen-ai-town.docile-moth-3354.chatgpt.site) · [完整玩法](docs/GAMEPLAY.md) · [更新日志](CHANGELOG.md) · [开发路线图](ROADMAP.md) · [MIT 许可证](LICENSE)

![License](https://img.shields.io/badge/license-MIT-green) ![Node.js](https://img.shields.io/badge/Node.js-24%2B-339933) ![AI](https://img.shields.io/badge/AI-optional-blue)

> 星灯小镇并不是把多个聊天机器人放进地图，而是一个有时间、职业、关系、记忆与经济活动的可玩 AI 社会模拟。

## ✨ 游戏亮点

| 系统 | 你可以体验什么 |
| --- | --- |
| 自主居民 | 十位原创居民拥有职业、日程、体力、饱腹和社交需求；会行走、工作、购物、实际果园/面包直售、社交、实际观画和读报、休息 |
| 大模型驱动 | 可选硅基流动（SiliconFlow）DeepSeek 模型规划行动、聊天及行程；免费规则模式也能运行 |
| 真实记忆 | 居民记录实际会话、工作、交易、抵达及东境实际休闲见闻，并可回忆既有经历 |
| 多人小镇 | 每人拥有独立旅行者、昵称和外观；共享 NPC、世界时钟、玩家位置、实时会合导航、地图即时表情、公共聊天、旅人互助篮、公共星莓花圃、双旅人星灯棋、同行观景及永久共建灯道 |
| 自由生活 | 育种解锁、双田扩建、种植与实时农事提醒、青禾农事实习证书及浇水时机提示、钓鱼与汐舟自主放流、烘焙、每日料理订单、自然材料采集、拾光灯与林语风铃制作、送礼、家具装饰、私人星羽雀旅伴、四景旅行册与最短同行路线、居民休闲信号、实时对话观察与会合、多人长椅同坐、委托、探索图鉴、星轨寻谜、三处静坐手册与季节天气 |
| 野外冒险 RPG（v1.5） | 3个野区、8个野怪点（史莱姆、蝙蝠、潮晶蟹、晶壳守卫）；Lv.1–20、生命/攻击/防御、经验与材料掉落、武器和防具、恢复药与安全休整；砾石、青禾、汐舟的三幕冒险主线和星灯巡护者认证；战斗个人化且不消耗 AI API |
| 观察与探索 | 68×42 像素地图、23 处地点、东境森林、南境潮岸、远东溪谷与五座木桥、实时小地图、自由缩放、NPC 跟随观察、实时需求图层、天气适配的日程查询和实际路线导航 |

## 🎮 开始游玩

**v1.5 三幕冒险主线：** 顶部冒险手册开启地图追踪，先向砾石完成初次训练，再以 Lv.2 与实际装备的铁剑或风铃长剑参与青禾的暮影巡护，最终以 Lv.4 与潮晶护甲挑战晶壳守卫并向汐舟认证，赢得「星灯巡护者」称号。每幕都需要实际接取、亲自击败、返访交付，不影响自由生活。

**v1.3 野外冒险：** 点击顶部「⚔ Lv.1」，前往风铃林外缘。到野怪相邻格点击攻击或按 Space，真实击败才获得经验、星币和战利品。在齿轮工坊购买、打造并装备武器/防具，提升等级挑战暮影林地、潮晶荒滩。战败安全回广场，原生活存档和物品不丢失。初版为主动发起的个人 PvE，小镇与旅人社交不受影响。

**v1.2 游戏主界面与成长旅程：** 默认进入全屏比例的跟随镜头，地图优先；人物、背包、任务、探索、联机、消息与设置收进按需打开的游戏菜单，不再常驻铺满页面。四章七个生活里程把印章、送书、第一次农事或钓鱼、出售、邻里赠礼及私人安家连成自主选择的成长路线，然后进入自由生活。走到田边即可直接在地图播种、浇水、收获，无需打开管理界面。

1. 打开[星灯小镇](https://lumen-ai-town.docile-moth-3354.chatgpt.site)，使用 ChatGPT 登录。
2. 默认进入共享小镇；在「设置 → 小镇与生活模拟」切换到自己的个人小镇或选择世界驱动模式。
3. 按住方向键或 WASD 移动，也可点击地图寻路；手机可使用地图上的方向键。点击右上「全镇」看全图，「地图」打开小地图。
4. 走到居民附近按 **E** 交谈、接任务；按 **F** 打开附近地标的实际玩法。野外相邻格按 **Space** 攻击，顶部等级按钮打开冒险装备；按 **I** 打开背包、**J** 打开任务，**Esc** 返回小镇。左上成长旅程实时提示下一项实际互动；可自由选择农田或水岸，也可随时暂停地图指引。
5. 底部游戏菜单保留所有玩法，展开旅人手册内的「玩法导航」，搜野餐、钓鱼、阅读等关键词，直接打开对应卡片；需要旧界面时可在「设置 → 高级工具与存档状态」切换。

免费模式不需要大模型 API。线上 AI 模式可在站点配置与额度允许时主动开启，玩家移动、种田和公共聊天不会消耗模型额度。

## 🚀 本地运行

需要 **Node.js 24+** 和 Git。无第三方 npm 依赖，无需 GPU，也无需 API Key；构建脚本仅用 Node，兼容常见桌面系统。

```bash
git clone https://github.com/3185140166/LumenTown.git
cd LumenTown
npm run build
npm test
npm run dev
```

打开 [http://127.0.0.1:5173/](http://127.0.0.1:5173/)。开发环境使用内存 SQLite 与模拟身份，默认免费规则模式；进程重启会丢失本地存档。默认只监听本机，切勿把此开发服务器暴露到互联网。

如需体验 AI 界面而不发起真实请求：

```bash
PREVIEW_MOCK_AI=1 npm run dev
```

Windows PowerShell 的模拟 AI 模式：`$env:PREVIEW_MOCK_AI='1'; npm run dev`。可用 `npm run dev -- --port 5174` 更换端口。

## 🧠 技术架构

```mermaid
flowchart TD
    P["玩家 · Canvas 网页"] --> W["Worker · 权威世界状态"]
    W --> E["模拟引擎<br/>路径 / 日程 / 经济 / 互动"]
    W --> M["记忆与关系<br/>真实事件证据"]
    W --> D["D1 · 共享与个人存档"]
    W --> Q["模型配额与动作校验"]
    Q --> L["可选 SiliconFlow LLM"]
    L --> Q
    Q --> E
```

引擎以低成本规则模式持续推进，LLM 异步提供计划，服务器校验动作、路径和交互条件，再将合法意图合并进世界。模型不会直接修改金币、任务或私人数据。

| 模块 | 位置 |
| --- | --- |
| 地图、路径与世界逻辑 | `src/map.js` · `src/navigation.js` · `src/world.js` |
| 记忆、关系与居民职业 | `src/memory.js` · `src/relationships.js` · `src/profession.js` |
| 经济与物品 | `src/npc-market.js` · `src/items.js` |
| 野外冒险 | `src/adventure.js` · `src/adventure-client.js` · `test/adventure.test.mjs`（权威 PvE、等级、装备、个人存档） |
| 前端与服务端 | `src/client.js` · `src/index.html` · `src/server.js` · `src/shared.js` |
| 数据库及测试 | `drizzle/` · `test/world.test.mjs` |

## 🔐 AI 配置与隐私

线上使用 ChatGPT Sites 的用户认证与 D1 数据库。生产部署需要独立数据库绑定与可信认证网关；本地预览使用模拟身份，不能作为公网服务器。规则模式不需要模型密钥。真实 AI 目前仅允许硅基流动的 `https://api.siliconflow.cn/v1/chat/completions`，尚未支持其他兼容服务商。

| 配置项 | 用途 |
| --- | --- |
| `LLM_PROVIDER` · `LLM_ENDPOINT` · `LLM_MODEL` | 模型服务配置 |
| `LLM_API_KEY` · `LLM_OWNER_UID` | **仅服务端 Secret** |
| `LLM_PUBLIC_AI` | 是否允许公共世界使用真实 AI |
| `LLM_PER_USER_CAP` · `LLM_GLOBAL_CAP` | 每用户与全站 UTC 日预算 |

开源代码不包含线上 API 密钥、账户凭据或实际玩家存档。若自行启用真实 AI，请使用自己的 API Key；不要把密钥放进代码、前端或 Git 历史。当前试玩站的真实 AI 调用有每人每日 50 次、全站每日 500 次的服务端上限，默认免费模式。

## 🤖 项目发起与自动维护

- **项目发起人：[Chao Zhang](https://github.com/3185140166)**：提出 AI 自主生活小镇构想、确定游戏方向、提供产品反馈与测试意见，拥有项目仓库。
- **自动维护与主要工程贡献者：Dot（OpenAI）**：根据项目路线图与玩家反馈自主调研、设计功能、实现代码、维护测试、更新文档、同步 GitHub 并部署试玩站。
- **持续迭代机制**：Dot 按约每 10 分钟检查一轮项目状态，在有明确且经过测试的改进时发布；不会为凑次数强行提交。默认使用离线和模拟测试，控制真实 API 成本。

这也是一次探索 AI 助手持续协作开发与维护真实软件项目的实验。人决定项目方向，AI 承担日常研发、质量保障与更新工作。

## 🛠️ 参与贡献

欢迎提出 Issue、功能建议和 Pull Request。请先阅读 [贡献指南](CONTRIBUTING.md)，游戏问题可使用 [中文反馈表单](https://github.com/3185140166/LumenTown/issues/new?template=bug_report.yml)，无需提交真实存档或密钥。提交前运行：

```bash
npm run security:check
npm run build
npm run validate
npm test
```

地图和像素角色由项目代码原创绘制。请勿提交真实密钥、私人数据、数据库导出或未获授权的素材。

项目采用 [MIT License](LICENSE)，欢迎学习、修改和二次开发。
