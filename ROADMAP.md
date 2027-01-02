# LumenTown 迭代路线图

**v8.0 居民发起的真实果园提议**：参考 [Generative Agents 的经历、反思、下一步计划](https://arxiv.org/abs/2304.03442)、[AI Town 的真实会话状态](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Widelands 基于实存供需](https://github.com/widelands/widelands/blob/master/src/economy/economy.cc)。旧需求回顾只展示历史，玩家需自行发现很多分散的服务；28日规则样本发现绘溪反复低饱腹且与青禾实际交流。基于三个完整日144次实际采样、今日真实果园工作和余量≥4，在原自然规则对话中首次提出居民简食摊，不抢占专项会话、不强制日程或自动开放。既有果园入口供旅人明确开放、实际库存交易完成后才记录首笔成交及绘溪本人真实用餐，免费事实问答、身份隔离和无新增资源/模型调用。

**v7.9.1 外环警示辨识度**：v7.9 实玩浅色沙地上的金色外环轮廓较弱，手机提示把动作词拆行。参考 [Xbox 多渠道提示](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/103)，对每个实际受威胁格补四组双重高对比角标，不改受击区域；HUD 保留招式、内移/外闪H和实计时，减少重复敌名。320/390及桌面实际闪避与读数检查。

**v7.9 星汐外环**：参考 [FLARE 独立状态技能与合法范围](https://github.com/flareteam/flare-engine/wiki/Power-Definitions) 和 [Veloren 闪避及冲击波](https://github.com/veloren/veloren/blob/master/CHANGELOG.md)。星汐巨像半血以下、旅人真实处于两格外围时下一次预警锁定合法外环；内侧一格或外部可躲开，贴身时仍是原全波。保存与读取形状、移动、H及触控、标记与实判统一；不改变旧攻击预警、资源、伤害或冷却。

**v7.8.4 并发对话与近场操作**：v7.8.3 真实交谈提示存在时曾将第三个钓鱼按钮挤到触控区。紧凑观察入口与居民行共享一排，保留完整可访问名称、原控制语义与互动优先级，三项玩法完整分行。用实际居民留言阅读后的并发对话验证320/390px全部入口与真正钓鱼触控。

**v7.8.3 手机近场三项玩法避让**：v7.8.2 真实390px码头截图显示第三钓鱼入口被裁去并贴住方向键。沿用已有拥挤联机操作的可见触控区域设计，仅三项近场玩法且无旅人折叠条的窄屏布局使用紧凑居民行、三项玩法行和方向键安全间距，保留原 F 顺序、不隐藏任何玩法。真实320/390px几何与实际点击钓鱼；原留言簿回归揭示额外遮挡，保持原锚点及碰撞检查，只在原位置都无法使用时增加有限的上方搜索。

**v7.8.2 码头真实渔获地图状态**：延续 [Widelands 真实库存门槛](https://github.com/widelands/widelands/blob/master/src/economy/economy.cc)，将已有鱼笼真实存货与当天实际食用凭证纳入现有附近玩法状态，不额外占用地图空间或改变午休、钓鱼入口及顺序；历史食用不冒充当天，规则实存才显示一份。

**v7.8 月湾低潮小鱼笼**：参考 [Widelands 需求库存门槛](https://github.com/widelands/widelands/blob/master/src/economy/economy.cc) 与 [实际生产条件](https://github.com/widelands/widelands/blob/master/data/tribes/buildings/productionsites/barbarians/ironmine/init.lua)。同样28日规则仿真，已有随身简餐和夕市代售时汐舟晚间饱腹为零190次，拆分原简餐则加剧白天饱腹偏低，撤回。原创可选低潮收笼：完成原职业、真实停驻、晴好低潮和一份存货上限，晚间实际在家休息并饥饿才用餐，无额外货币、工资或旅人资源。

**v7.7 今日安全练习路线**：参考 [Veloren 开源训练木桩](https://github.com/veloren/veloren/blob/master/CHANGELOG.md) 和 [FLARE 技能状态与冷却分离](https://github.com/flareteam/flare-engine/wiki/Power-Definitions)。将已有四种安全训练连成每日可选目标，真实3次 J、1次 K、成功 L、实际 H 两格，Lv.2 解锁后进阶。原个人分日记录派生，不新造经验、货币、记录或模型请求；冒险面板展示进度并用真实合法相邻路径返回木桩。双端实际0→4及返回，保留实战状态。

**v7.6.7 手机动作回执避让状态栏**：v7.6.6 实玩安全闪避完成后，真实回执在390px遮住经验条。非战斗窄屏状态栏下预留安全距离，不改变战斗提示、操作键和实际状态。双端真实闪避与320/390px可见几何验证。

**v7.6.6 拥挤会合终点可见性**：v7.6.5 手机实机画面出现其他旅行者遮挡紫色圆点。在可读视野中，仅对当前有效居民路线最后一格、非战斗非行走的预览，在角色图层之后重绘空心高对比圆环，不改变碰撞、点击和路线。双端实际画布按终点四象限像素校验。

**v7.6.5 会合路线退出与终点语义**：v7.6.4 实玩中路线在居民前方结束，原说明却只展示居民坐标，且取消后停留自由视野。明确真实步行终点进入3格合法范围、目标会移动；本次自动局部镜头取消时返回跟随，原任务和独立草稿不动。真实双端取消后通过既有目的地搜索重新选择并实际抵达。

**v7.6.4 会合名牌安全边界**： v7.6.3 手机上虽然路线和人物中心可见，名牌仍被路线卡遮挡。局部视野对双方角色头顶增加真实安全余量，北侧边界必要时加最多64像素视觉留白，仅在当前居民路线与世界生效，优先目标名牌，离开预览恢复默认镜头。

**v7.6.3 短途会合局部视野**： v7.6.2 实机手机版5格会合路线被全镇缩小，地名拥挤。仅对12格内短路线，按当前画布与HUD安全边界选择能容纳旅人、真实路线及实际居民的既有局部观察倍率；不能完整容纳时保留全图。原路线、显式移动、草稿和常用跟随视距不变。

**v7.6.2 走散后继续交谈**： 共享世界可能在玩家输入草稿时继续推进。超出3个可通行格后，原快捷交谈增加当前合法会合路线入口；复用已有目的地预览与真实步行，到达后显式开启同一居民对话，保留未发送草稿与个人存档隔离。

**v7.6.1 攻击反馈边界同步**： v7.6 实机截图的攻击按钮仍可能滞后一个180ms HUD刷新周期。按当前世界、服务器时钟和本地挥剑恢复的实际剩余时间，仅在300ms缓冲窗口开启与冷却结束安排一次性重绘，并显示“可预按”；切换世界或隐藏界面取消过期刷新；保持实判和原攻击节奏。

**v7.6 攻击缓冲边界**：参考 [Godot 输入缓冲示例](https://github.com/drkitt/godot-input-buffer) 和 [Godot 输入帧累积文档](https://docs.godotengine.org/en/latest/classes/class_input.html)。v7.5.2 木桩实玩偶发普通攻击请求未发出；复现为1000ms短按、1300ms截止、1298ms仍冷却、首个可执行帧1316ms被丢弃。仅对实际处于最后300ms且接近截止边界的短按给予最多48ms帧宽限，保留单槽、原冷却、世界/锁定/菜单取消和服务端实判。确定性测试含300ms边界、301ms过早及过期与换档；双端实玩真正短按一次只命中一次，不新增实际收益。

**v7.5.2 模型可用地标一致**：延续 [AI Town 输入校验与状态分层](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)。原模型规划包含全部24地标，即使私人或公共世界尚未实际开放雨亭时，模型仍可能提议无效路线并回退。候选地名与现有引擎使用同一开放判定；未开放时23个、开放后24个，地图仍显示可开放提示，既有规则、盖章及资源不变。双世界模型替身验证实际开放隔离和旧存档。

**v7.5.1 对话发送前额度提示**：参考 [Xbox 界面操作上下文](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/114)。v7.4 实际模型不可用的双端对话中，用户虽然知道部分事实问答免费，却不能在发送前确认当前输入是否属于此类。原状态行按草稿更新，区分确定免费、可能消耗1次及不可发送，保留真实距离；不增加额外卡片、不发送草稿、服务端仍校验。双端真实输入普通和事实问题并检验实际规则回复。

**v7.5 模型自主会面可行性线索**：参考 [AI Town 会话走近才能参加及引擎校验](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Generative Agents 规划与反思](https://arxiv.org/abs/2304.03442)。旧批量模型只能看到地名、行动和空闲余量，难以在地图障碍下推断可行双人目的地。附加最多3组真实短路、双方空闲和话题候选，优先社交偏低且不抢占工作、已有会面或恢复；模型仍可自主选择，最新引擎再次校验，不把建议当经历。28日规则仿真1344次采样中29次存在候选，合计48组选项、3种居民配对，单次JSON最大214字节；仅在有建议时附加，保持原模型请求数和输出预算。封闭模型替身验证候选合法及实际会面。

**v7.4 事实问答预算一致**：参考 [AI Town 规则与模型的分层](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)。v7.2 已有真实三日需求回顾不调用模型，但模型不可用时快捷交谈仍阻止发送；私人海图、日巡、街区档案等若干原本固定规则的问题在授权前检查不一致。以同一无状态判定连接浏览器、公共和私人授权前检查及实际规则分发；仅12类现有固定规则问答，所有其他普通聊天照原授权、额度和实际到达校验。零新增调用，真实双端发送及无提供商访客拒绝普通聊天测试。

**v7.3.2 快捷交谈餐食入口**：参考 [Xbox UI 上下文](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/114)。v7.3.1 手机真实蜜芽暖汤收购画面仍堆叠缺面包、缺菇汤的灰色按钮，挤压当日委托。现场交谈与完整档案一致，只显示实际持有的餐食；无餐食时一条补给提示，已分享则说明今日状态。保留有偿出售和直接分享的原判定、私档隔离、任务与存档，双端验证空背包、买面包后的入口、实际暖汤交易。

**v7.3.1 闪避练习可读性**：参考 [Xbox 多渠道提示](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/103) 与 [UI 上下文](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/114)。v7.3 双端实际画面出现上一轮格挡文字遮住新落点计时。活动演练优先显示预警，实时计算窗口，明确模拟落点、合法自动方向和两格路线；手动方向仍优先，服务器重新校验，无新推理或属性变化。

**v7.3 工坊闪避演练**：参考 [Godot 动作 RPG 翻滚](https://github.com/rhian-cs/godot-action-rpg-tutorial) 与 [GDQuest 命中/承伤区域](https://github.com/gdquest-demos/godot-4-hitbox-hurtbox)。已有木桩只能练普攻、蓄力、格挡，不能安全试走闪避。明确在木桩相邻安全格启动模拟落点，1.5秒预警、最后0.9秒 H/触控/Shift 真正两格合法闪避，自动方向只选择完整合法路径；移动离开取消，过期不计失败，独立练习记录，无真实战斗收益或冷却。

**v7.2.1 真实模型长期需求线索**：参考 [Generative Agents 经历—反思—规划](https://arxiv.org/abs/2304.03442)。28日仿真中直接改写规则目标虽然减少少量零需求采样，却使17项既有长周期玩法回归失败，故撤回。改为仅在已有批量模型规划中加入三个完整游戏日144次采样、偏低≥65%的简短有效线索，使模型在合法空闲路线、库存和既有目标条件允许时优先关注；零新增模型请求、无规则模式行为变化、无原始采样或私人信息外传。

**v7.2 居民三日需求回顾**：参考 [Generative Agents 的长期经历与反思](https://arxiv.org/abs/2304.03442) 和 [AI Town 的结构化记忆](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)。旧世界只有8次短期心情采样，28日规则模拟发现汐舟/夜铃社交为零654/760个采样点，绘溪饱腹为零229点，但旧三日目标在午夜即时状态选取。先记录真实需求采样并向旅人提供有范围的自主回顾，严格区分完整日与不足记录；下一阶段再依据观察验证是否应调整居民计划，不凭空补记、不新增推理调用。

**v7.1.3 居民餐食操作精简**：参考 [Xbox 界面可操作上下文](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/114)。7.1.2 双端实际居民档案中，背包没有食物却显示六个禁用分享按钮，占据窄屏主要区域。只展示实际持有的食物，空背包明确提示购买或烹饪；保留真实距离、当日限制和分享规则，双端验证从空背包到实际买入、分享和扣除。

**v7.1.2 居民用餐来源一致性**：参考 [AI Town 的结构化事件与对话记忆](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)。实际规则仿真显示绘溪的果园星莓 #496 和夕市面包 #1080 均被当前饱腹问答误称为家中简餐，居民档案还错误标记夕市与有偿旅人餐。共享权威餐源描述，支持自然「你饿了吗」，对话与居民档案一致，保留真实事件证据及所有经济规则。

**v7.1.1 格挡演练可操作提示**：参考 [Xbox UI 上下文可访问性](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/114) 和 [非颜色单一提示](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103)。真实桌面及手机演练完成后，入口灰色但未说明缺少练习战意。以当前真实状态直接提示按 J 命中恢复、冷却和可开始，守势时明确实时窗口；保持服务器时钟与资源判定不变。

**v7.1 安全格挡演练**：沿用原地图木桩，明确启动模拟 1.5 秒预警，最后 0.9 秒守势，实战认证后最后 0.45 秒精准；依据实际结算独立记录，绝无真实战斗收益。双端真实输入并验证真实 HP、XP、战意不变。

**v5.6 巡护公告邻里转述**：在真实阅读（v3.4）和原有自然对话中连接匿名公共活动与居民独立知识。只允许阅读者真实向未知情邻居讲述，证据保留公告及阅读两级，不分享旅人身份；不新增强制会面或资源。

**v5.5 晶壳守卫蓄力破招**：参考 [FLARE 的敌人阶段能力](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference)，以原有蓄力与敌攻时钟形成一次性真实时机；必须命中且非致死首次跨过半血，普通攻击和逾期不触发。保留原有等级、属性、收益、战意和其他野怪行为。

**v4.7.2 退回未开战巡护**：自选每日巡护后若选错，可在实际委托者身边明确退回尚无战斗证明的委托，每游戏日一次。接取记录与退回凭证分离，已有战斗进度和当日奖励不允许退回；零奖励、零资源和属性改变，重新接取从零开始。真实双端验证按钮、私档隔离及同revision并发防重复。

**v4.7.1 巡护选择可读性**：v4.7 双端实际画面中星币奖励与「前往居民」连在一起。标题、奖励、等级目标与实时合法步行距离分层陈列，明确原轮换并非安全风险判断；实际路线只计算到居民合法交谈范围，不自动接取或移动。

**v4.7 每日巡护自主选择**：参考 [FLARE 的任务与条件](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference) 与 [AI Town 角色行为及实际寻路](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)。完成主线认证后原每日委托只能按游戏日轮换，玩家不能按想挑战的区域或风险选择。每日显示实际已解锁的巡护，原轮换只作推荐，地图依旧走到对应居民身边再明确接取；仅一个个人委托有效，完成日只发一次原奖励、跨日保留原进度。自由选择不增加资源、模型调用或公共个人信息。双端真实取得下一幕认证，自选非推荐委托并实际击败两只、领取奖励。

**v4.6.2 双装备方案**：参考 [FLARE 次要装备方案](https://github.com/flareteam/flare-game/discussions/887) 及 [装备槽与切换按钮定义](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference)。有攻防变体后，逐件换装需要多次操作。新个人A/B方案只捕获当前实际拥有且等级允许的武器/护甲；小镇安全位置明确保存/覆盖或原子切换，预览当前等级及流派下两项属性，不允许伪造装备或战斗中切换整套。旧单件装备、进度和额度规则保持。真实双端先获取变体、保存两个方案、互换并刷新；并发旧revision、公共个人档与旧私人档独立。

**v4.6.1 装备筛选与换装**：参考 [Godot ItemList](https://docs.godotengine.org/en/stable/classes/class_itemlist.html) 与 [FLARE 的库存排列和属性说明](https://github.com/flareteam/flare-game/discussions/1020)。真实手机工坊画面显示已打造装备仍带旧材料0/3，且装备栏在长面板底部。增加当前装备与攻防入口，明确按权威已拥有/可获取筛选；获取后切到已拥有并聚焦刚获得物品，但不自动装备。避免误把过往配方当成当前缺材料，保留旧经济、距离、装备门槛及地图动作。

**v4.6 装备横向成长**：参考 [Veloren 同级不同玩法的装备路线](https://veloren.net/blog/devblog-121/) 与 [FLARE 属性参考](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference)。旧武器只有攻击、护甲只有防御，同阶段只有单向升级。原创新工坊变体潮纹护刃与疾风轻甲，已有原件+实际本人图鉴击败证明+等级+到工坊才解锁，保留原件、无额外价格或材料、不改变现有任务指定装备条件。真实属性同预算7或5：−2攻击/+2防御、+2攻击/−2防御，攻击和防御同时显示比较；不同像素轮廓、装备才生效。实际战斗伤害差2及预警承伤差2，旧材料出售保留需求不变。双端从旧正常成长流程达到Lv3/5、打怪、解锁换装再刷新验证。

**v4.5.3 多人拥挤触控**：参考 [Godot 滚动容器](https://docs.godotengine.org/en/stable/classes/class_scrollcontainer.html) 与 [WCAG 2.2 最小触控目标](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum)。真实390px共享小镇十位旅人同场且有观察对话时，NPC/地标按钮两行堆叠，旅人展开按钮被27%高度裁切。多人时限定两类快速操作单行横向浏览，保留原按钮、至少34px高度；仅明确展开社交列表后增高至42%，始终在方向键上方。320/390px实际共享场景验收所有入口点击命中和展开，原合法距离与共享数据不变。

**v4.5.2 联机空闲同步**：延续 [RFC 9110 条件读取](https://www.rfc-editor.org/rfc/rfc9110.html#name-if-none-match) 与 [RFC 9111 缓存限制](https://www.rfc-editor.org/rfc/rfc9111.html)，游戏每3.5秒原完整 GET 也可按当次真实内容 SHA-256 摘要协商5个大字段。首屏/旧客户端/恢复仍完整，无共享缓存、请求头有界且无真实文本；异常时一次无摘要 GET，无法确认则保留上一画面。真实七日 API GET 个人422837→5067 B（gzip46864→2049），公共436519→17437 B（gzip48943→5162）；当前额度50仍正确、玩家世隔离、共享时钟更新、未授权请求401，无真实模型。

**v4.5.1 隐藏界面渲染**：参考 [Godot CanvasItem 按可见性绘制](https://docs.godotengine.org/en/stable/classes/class_canvasitem.html) 与 [Chrome 团队 DOM 大小和交互性能](https://web.dev/articles/dom-size-and-interactivity)。原游戏地图行走中 renderUI() 仍构造隐藏的居民/旅人面板、绑定事件和头像渲染。依据实际抽屉可见性跳过隐藏面板的 DOM 更新；再次打开或切换旧工作台时立即重新从当前状态生成，地图与任务 HUD/个人存档及在线状态不变。浏览器同一真实存档强制原旧渲染路径和新可见性路径比较，真实移动后检查面板重开与旧布局。

**v4.5 高频存档同步**：参考 [Godot MultiplayerSynchronizer 的按变化复制](https://docs.godotengine.org/en/stable/classes/class_multiplayersynchronizer.html) 与 [RFC 9110 内容验证器](https://www.rfc-editor.org/rfc/rfc9110.html#name-if-none-match)，原创无状态内容寻址：移动/攻击/闪避/防守/怪物节拍中只协商5个大字段，当前授权完整投影逐字段核验 SHA-256，匹配才省略。客户端以本次请求的不可变序列化快照恢复，非法应答只读同步、绝不重放；服务端仍检查角色/世界 revision、资源、预算和身份。7日真实隔离 API 移动：个人 423818→5979 B（gzip 47042→2133），公共 437380→18230 B（gzip 49490→5165）；均为实际 JSON 响应字节和离线 gzip 对比，不是生产网络时延。另验证共享世界推进时不使用旧 NPC、跨账户私聊摘要不匹配、旧客户端仍获完整状态。

**v4.4.3 历史真实行程**：参考 [AI Town 权威寻路与逐步坐标](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Generative Agents 空间记忆](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/spatial_memory.py)。7日相同规则仿真234次抵达、56个居民日，最多三个不同地点共143个可取回，旧100、新142，零误归属、空白日7→0。本人实际抵达地标才存入有限36项，旧存档不回填；相同7日状态序列化体积393368→422591字节（约+7.4%），后续优化同步体积，不降低真实证据。

**v4.4.2 历史邻里交流**：参考 [AI Town 会话结束后记忆](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [Generative Agents 事件主客体记忆](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/associative_memory.py)。相同7日规则仿真55个有交流居民日，最多三条可取回129条，旧91、新127，空白居民日6→0，误归属0。新增有限问候凭证，复用现有会话归档，不增模型调用或复制素材。

**v4.4.1 真实用餐记忆**：参考 [Generative Agents 事件关联记忆](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/associative_memory.py) 和 [AI Town 分类记忆](https://github.com/a16z-infra/ai-town/blob/main/convex/agent/memory.ts)。相同7日规则仿真60个有用餐居民日，旧取回5/83真实餐次，新取回83/83、无误归属。仅在实际食用事件与该居民权威餐食凭证一致时记录；不会泄露贡献旅人身份，不改变代币或经济。

**v4.4 居民过往日记与自然回顾**：参考 [AI Town 按会话主题检索记忆](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [Generative Agents 相关性、重要性与最近性检索](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/retrieve.py)。现有今日回顾无法精确回答昨天；改为明确游戏日、最多三条真实记录、过期记忆从本人封存日记补充。快捷提问仅填入草稿，日期/事件证据规则与真实模型共享，不新增模型调用或公共个人数据。

**v4.3.2 可暂歇试炼**：多阶段自选挑战应允许返回安全点休息而非强制放弃。沿用石台真实本地交互，保留已有封印证据、暂歇时恢复普通守卫、守卫完好后继续；服务端核验与玩家档隔离不变。

**v4.3.1 大型野怪接触可辨识性**：真实回响试炼手机截图中，纵向相邻的高大守卫和旅人轮廓重叠；将已有仅同格接触的有界视觉错开扩展至同列纵向相邻重型野怪，真实移动、点击投影、攻击与预警范围不变。

**v4.3 回响试炼**：参考 [Veloren 横向成长和战斗取舍](https://veloren.net/blog/devblog-246/) 与 [层级难度设计](https://veloren.net/blog/devblog-147/)。隔离引擎固定等级/装备样本表明 Lv.12 回响装备普攻5次即可击破守卫、零承伤；从 Lv.8 到 Lv.20 至少需29次最高经验值守卫击杀。通过可选三重封印代替强制刷级：真实震荡落空才打开金色反击契机，三次各自实际攻击才完成。保留普通战斗、装备、原资源与个人存档，不复制素材或付费模型。

**v4.2.5 窄屏观察状态可读性**：实际居民点击验收发现 390px 观察状态和返回按钮被生命 HUD 遮挡。将原控件移至生命栏下方，保留可读当前路线及真实交谈内容，不增加常驻面板；原任务追踪仅在观察时暂隐，返回后恢复。

**v4.2.4 拥挤角色点击**：真实引擎同格交谈画面中两人宽松点击范围重叠。按实际渲染的中心距离挑选人物，保留合法地图动作、原互动范围与旅行者位置；对话观察对象可直接点击切换。

**v4.2.3 地图对话可读性**：参考 [Godot 可伸缩 UI 容器](https://docs.godotengine.org/en/stable/tutorials/ui/gui_containers.html) 和 [AI Town 独立的真实对话状态](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)。390px 实际引擎场景中对话气泡曾被三行交互区遮住。以渲染后的实际 HUD 尺寸作为气泡避让区，无法展示时复用原观察控件显示当前同一会话真实话语，维持窄屏固定宽度、不新增面板或自动移动。

**v4.2.2 居民彼此的真实接近**：参考 [AI Town 引擎对话与实际位置](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [Generative Agents 的感知、计划与执行分离](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/persona.py)。三位自定义居民加入、模拟模型多样路线七天复现橙璃与小邮隔池继续交谈（实际距离4格，原2格曼哈顿）；改用最多13格的真实步行邻域，两个相同随机种子下仍有74及73次会话，错误活动与候选归零。保留路径上的真实擦肩和社会关系，不复制源码。

## 维护原则
- 用户的公共 MIT 开源 GitHub 仓库为源代码记录（2026-12-25 已授权公开），公开试玩 Site 为可玩版本（用户 2026-12-24 18:16 JST 授权公开，18:23–18:27 JST 授权共享新公共世界与公共 AI）。公共 NPC 独立共享，玩家个人存档及聊天隔离。每人 50 次/UTC 日，全站 500 次/UTC 日；计费和授权由服务端强制执行。每次修改要保留存档兼容性，明确标记版本与测试结果。
- 每次提交前运行安全扫描并人工审查差异，不提交 API 密钥、运行时秘密、个人对话或真实玩家存档。不提高 API 消耗上限；维护测试优先用模拟供应商；用户已授权每次迭代必要时最多 3 条小型真实 API 请求，单日累计最多 6 次（含失败尝试；无可靠跨轮计数和安全调用路径则仅离线测试），用虚构数据、短输出，并记录用量。不启动无人值守的游戏推理循环。
- 先做可感知的游戏体验，再做技术架构扩张。分阶段开发和验证，集成成有主题且可验证的大版本，不为凑迭代数添加碎片卡片。不要复制未明确授权的角色精灵、地图素材或品牌资产。

## v1.x 游戏体验重构（2026-12-28 玩家反馈）
玩家优先希望的是游戏而不是模拟器后台。**设计目标：进入世界 → 亲自探索与交互 → 获得物品、故事或关系进展 → 回到世界继续生活。** 现有规则和真实证据作为幕后系统，不再将后台数据常驻暴露于游戏场景。

| 阶段 | 体验目标 | 验收 |
| --- | --- | --- |
| v1.0（本次） | 地图成为主画面、默认镜头跟随、沉浸 HUD 与可关闭的游戏手册/设置 | 桌面、手机地图约88%视口；真实移动、NPC和地标互动、菜单、旧布局与切档 |
| v1.1（本次）：游戏循环 | 新旅人从接取送书、探索地标到第一种实际生活活动，任务和成长进程逐步引导而非一次展示70种玩法 | 实际四章七里程、种植与水岸分支、真实出售/赠礼/安家，完成后进入自由生活；无额外API |
| v1.2：地图中的直接生活互动 | 田边完成播种、浇水、成长、收获的完整游戏循环，不离开主地图 | 桌面星莓、手机日光萝卜真实完整循环，原管理入口与存档保留、0额外API |
| v1.3：野外 RPG 冒险 | 野怪、实际主动战斗、经验等级到装备成长循环，同时保留小镇安全与生活 | 3野区、8怪物、6装备、真实掉落/锻造/恢复，桌面手机实玩和API双账户隔离 |
| v1.4：野外动态战斗 | 真实怪物巡逻→受击→合法追击→撤退出战区→归位→继续巡逻 | 3野区8独立领地，合法逐步移动、血量与奖励正确、桌面手机、双账户隔离，零模型调用 |
| v1.5：三幕冒险主线 | 原训练→暮影巡护→潮晶守护，等级和装备成为实际任务门槛，居民实际认证与公开世界个人隔离 | 真正击败、需要装备、合法返访、有效凭证、全流程桌面手机、并发与旧档验证 |
| v1.6：远行补给闭环 | 田地／钓鱼／料理直接服务野外探险，已有餐点可自主选择给居民或作旅行餐 | 实际生产、熬汤、走到野区、脱战食用，旧库存与个人隔离，零模型调用 |
| v2.0：动作战斗重构 | 主动怪物警戒、追击、预警攻击；明确锁定与常驻等级/HP/XP/任务；键鼠和手机操作分离 | 实际合法移动、及时闪避、J/K/L和手机操作、旧主线认证、并发与隔离，零模型调用 |
| 后续二：地图与美术 | 街区视觉主题、建筑识别、像素细节、设施内部交互与昼夜环境层次 | 地图中自然辨认目标、按需进入交互画面；保持合法通行与旧存档 |
| 后续三：居民与联机 | 更丰富的 NPC 可见互动、关系和任务链，旅人合作目标融入场景 | 实际靠近与到达、事件凭证、联机各自进度和隐私、规则模式完整可玩 |

实施优先级：先完成体验层的整体改变，再投入新系统。10分钟检查/开发节奏不等于每10分钟发布；只有主题完整、实际浏览器试玩及回归验证通过后发布。保留全部原玩法和向后兼容。

**v4.2.1 池岸视觉与路线对齐**：参考 [Godot TileSet 的绘画、碰撞和导航一致性](https://docs.godotengine.org/en/stable/tutorials/2d/using_tilesets.html)。v4.2 真实双端截图发现池塘合法北岸的水色覆盖人物脚部；整条北岸道路留干，选中环贴近脚底并保留连续水体、四季装饰和水面动态；地理与存档不变。

**v4.2.0 真实通行距离互动**：参考 [AI Town 对话邀请到真实靠近的阶段](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Generative Agents 计划及实际位置执行分离](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/persona.py)。自然运行17个生活节拍复现蓝团与旅人曼哈顿3格但池岸实际合法5格；过去可以隔障碍交谈/送礼/交付。统一服务端、地图交互、人物详情和任务导航为有限3步可通行邻域；真实绕行才可交互，不改变位置、原任务和奖励，拒绝不消耗模型额度。

**v4.1.1 当前目标与日程提示**：参考 Generative Agents [长期时段计划](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/scratch.py) 与 [实际执行分离](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/persona.py)。针对 v4.1 新档问安排仍只有泛化初始目标的实玩问题，复用原居民真实日程函数给出下一通常时段、地点与活动，明确可能随需求调整，不虚构已完成活动或强行改变当前路线；模型得到同一可核实预计时段，定位问题不堆叠日程。

**v4.1.0 对话记忆与当前生活**：参考 [Generative Agents 的观察、检索与反思分离](https://arxiv.org/abs/2304.03442) 和 [AI Town 的会话与语义记忆层](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)。真实 Chromium 试玩发现反复问今日安排时旧回答递归膨胀。原创实现当前行动/位置/目的地/目标直接回答，明确区分今日已完成经历；玩家历史发言与事实证据分离，不再把助手的旧回忆当成新观察。旧私聊原始记录不重写，仅检索和模型上下文投影时去掉递归回复。当前计划仅使用真实活动状态，自然回忆引用实际发言，规则和模型模式均不增加自动调用。

**v4.0.1 快捷交谈空间优化**：参考 [Godot Dialogue Manager 的自定义对话与选项呈现](https://github.com/nathanhoad/godot_dialogue_manager/blob/main/docs/Dialogue_Balloons.md)，从 v4.0 实玩发现空聊天区域过高，按真实消息展开，而不是让交谈、任务和赠礼被空白挡住；触控打开避免不必要的软键盘焦点。保持原对话流程及跨档隔离。

**v4.0.0 实战技巧课**：参考 [Godot 输入动作与长按区分](https://docs.godotengine.org/en/stable/tutorials/inputs/input_examples.html) 与 [FLARE 的技能范围/冷却设计](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference)，原有战斗动作变成可选的真实练习，避免把按键或战斗事件当作完成证明；通过实际伤害、格挡和合法位移记录单次个人凭证，现场认证，不增加资源。

**v3.9.0 富余原料订单**：参考 [OpenTTD 的实际货物需求及运输容量](https://wiki.openttd.org/en/Manual/Passenger%20and%20cargo%20distribution) 与 [Luanti 的地点库存与交易守恒](https://github.com/minetest-mods/commoditymarket)。28日模拟发现雨亭开放后真实有限面包供应导致部分居民分配退化，但果园星莓库存积压；通过明确可选的实际供货及额外半小时烘焙增加资源，不以降低别处预留作为捷径。多场景比较整体饥饿有所改善，个体行为差异仍存在。

**v3.8.0 湾畔雨亭**：参考 [AI Town 的引擎与对话分层](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)、[Veloren NPC 意图与执行](https://docs.veloren.net/veloren_rtsim/rule/npc_ai/index.html) 和 [FSM-CitySim 需求调度](https://github.com/NicolasCalafiore/FSM-CitySim)，原创可选近程闲暇休息地点；只依据真实天气、饱腹、社交、路程与职业时段，无虚构到达或复制美术。

**v3.7.0 暖汤生活交易**：参考 [Agora 居民需求与交易](https://github.com/nicolagheza/Agora) 和 [Veloren 实际库存任务](https://docs.veloren.net/veloren_rtsim/rule/npc_ai/quest/index.html)，原创现场料理出售，预算和饥饿决定，不添加奖励通货，真实账本守恒。

**v3.6.0 守卫后摇反击**：参考 [Veloren 攻击间隔](https://veloren.net/blog/devblog-242/) 与 [Godot 敌人状态机](https://github.com/CodingQuests/godot-state-machine)，原创一次性反击奖励，真实落空后才生效，保持原服务器时序、位置判定及奖励。

**v3.5.0 真实居民需求委托**：参考 [Veloren 动态世界与有意义的任务](https://veloren.net/blog/devblog-61/) 和 [NPC 承担基于需求的委托](https://veloren.net/blog/devblog-248/)；独立实现蜜芽实际星莓短缺、实际在岗及居民预算决定有偿采购，复用原真实库存和烘焙证据，等额玩家与居民资金转移，双存档 CAS、匿名化。无复制资源或额外推理。

**v3.0.0 战斗流派**：参考 [GDQuest 基础/最终战斗属性分层](https://github.com/gdquest-demos/godot-2d-jrpg-combat/) 与 [FLARE 被动能力、属性约束](https://github.com/flareteam/flare-engine/wiki/Power-Definitions)，独立实现均衡、破阵、坚守的互斥属性选择；真实训练凭证、等级和工坊位置限制，服务器统一计算攻防、保留原攻击与闪避节奏，不复制任何源码、素材。

**v2.9.0 星灯驿站**：参考 [FLARE Empyrean 地标间驿站设计](https://github.com/flareteam/flare-game/wiki/Codename-Empyrean-design-guide) 和 [FLARE 地图事件](https://github.com/flareteam/flare-engine/wiki/Map-Files)，原创五处安全驿站，实际步行点亮、主动选择搭乘、战斗与步行挑战互斥，搭乘不计作步行证明；不复制代码、美术或游戏素材。

**v2.8.0 遗迹勘测**：参考 [Flare 地图事件与局部交互](https://github.com/flareteam/flare-engine/wiki/Map-Files)、[Flare 事件激活、奖励及任务状态](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference) 以及 [Veloren 地牢探索记录](https://github.com/veloren/veloren/blob/master/CHANGELOG.md)，独立设计实际守卫胜利→实际三碑勘测→实地石台完成的探索闭环。个人证据、原地F和移动严格分离，三碑任何顺序，奖励仅一次；夜铃基于本人凭证回应。

**v2.7.0 云廊遗迹**：参考 [Flare Engine 能力状态及属性](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference) 和 [Veloren 战斗与世界进展](https://veloren.net/blog/devblog-100/) / [区域内容](https://veloren.net/blog/devblog-246/)，独立设计第五野区、可读范围预警与真实Lv.7–8装备成长。地图范围扩展、旧存档迁移、旧居民触发区保持和实际浏览器控制作为发布门槛。

**v2.6.2 同格多人可视化**：真实11人与16人聚集测试发现单行精灵横跨地图。按实际同格角色稳定分层绘制，保持自己的逻辑坐标与高亮一致，所有公共坐标及地图路径保持原样。

**v2.6.1 多人地图视野**：真实手机双玩家截图发现附近旅人的列表占用大量地图，默认折叠为人数，主动展开全部可交互玩家，保留真实在线状态和原公开挥手规则；高级布局仍为完整列表。

**v2.6.0 工坊材料研究**：参考 [Veloren 经济仿真及材料交易](https://veloren.net/blog/devblog-114/) 与 [居民职业及实际需求库存](https://veloren.net/blog/devblog-104/)、[rAthena Eden 道具交付与战斗任务](https://github.com/rathena/rathena/blob/master/npc/re/quests/eden/26-40.txt)，独立实现四类掉落材料的实际收购、打造保留、居民新工作证据和永久试片陈列。不复制游戏代码或素材；共享记录不含贡献者身份，实际收购凭证隔离。

**v2.5.12 窄屏实地战斗视野**：来自 v2.5.11 独立真实 Chromium 手机截图的名牌遮挡问题，在跟随战斗镜头加入更充足的平滑横向留白，未追踪任务时收起手机无内容行；不隐藏真实任务或修改坐标。

**v2.5.11 即时闪避输入**：参考 [Godot 输入动作与多种输入绑定分离](https://github.com/godotengine/godot-docs/blob/master/tutorials/inputs/controllers_gamepads_joysticks.rst)；H 作为与 J/K/L 相邻的独立触发键，复用现有方向、缓冲及服务器闪避，不改变 Shift 原生导航兼容。

**v2.5.10 战斗对象血条**：参考 [GDQuest 生命条与角色世界坐标分离](https://github.com/gdquest-demos/godot-make-pro-2d-games)，把实际交战或受伤目标生命比例同步至已有清晰名牌，避免同名牌遮盖 Canvas 血条；保留原地形、战斗判定和碰撞避让。

**v2.5.9 实地操作提示**：参考 [GDQuest 动作 RPG 的近战与界面分层](https://github.com/gdquest-demos/godot-make-pro-2d-games) 和 [命中区域上真实攻击操作](https://github.com/gdquest-demos/godot-4-hitbox-hurtbox)，在原目标行根据实际战斗状态提示相邻、自由挥剑、连续攻击和重选；不增加弹窗或复制素材。

**v2.5.8 技能命中视觉反馈**：参考 [GDQuest 真实命中事件](https://github.com/gdquest-demos/godot-4-hitbox-hurtbox) 与 [Veloren 按命中结果呈现战斗反馈](https://veloren.net/blog/devblog-114/)，用原权威实际技能回执绘制差异化剑弧；不复制素材、不影响战斗判定。

**v2.5.7 生命与危险可见性**：参考 [W3C 使用色彩与文字并行表达](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)，在已有常驻生命栏中呈现真实低血量及条件致命风险，计算遵循现有权威敌攻、冷却和守势，不更改游戏规则或地图空间。

**v2.5.6 自由技能与显式锁定分离**：参考 [Godot-Action-Combat 自由瞄准的近战](https://github.com/Ceisriel/Godot-Action-Combat)、[GDQuest 真实可选目标与可取消动作队列](https://github.com/gdquest-demos/godot-open-rpg/blob/main/CHANGELOG.md)，使用现有实际相邻选敌、预警和服务端校验独立实现两种技能；不自动建立或切换手动锁定。

**v2.5.5 普攻缓冲跨输入设备**：参考 [Godot Input Buffer](https://github.com/drkitt/godot-input-buffer) 的短时单次输入和 [locomotion-godot 攻击接受与实际执行分离](https://github.com/Johnz86/locomotion-godot/blob/main/docs/educational_guide.md)，独立实现触屏/鼠标/键盘共用单次缓冲，取消或更高优先级时清理，不改变服务器冷却或命中判定。

**v2.5.4 安全材料余量**：参考 [Veloren 道具和材料交易](https://veloren.net/blog/devblog-114/) 的独立资源流转设计，原创基于所有未拥有装备材料需求的保留量；集市显式批量售出当前余量，权威存档校验精确份数，个人交易保持隔离。

**v2.5.3 首屏欢迎**：参考 [FLARE 游戏介绍](https://www.flarerpg.org/games.html) 的探索与成长定位，使用原创像素场景与真实地图定义展示生活和动作 RPG；移动响应式、可键盘聚焦的明确登录入口，不修改任何认证策略。

**v2.5.2 日巡事实问答**：参考 [AI Town 对话与权威世界状态分层](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [Generative Agents 经验记录原则](https://arxiv.org/abs/2304.03442)，区分日巡和永久委托意图，复用个人真实任务状态和负责居民的接取/交付凭证；明确事实查询不进入模型推理或隐式任务动作，不改变正常自由聊天。

**v2.5.1 巡护目标可视化**：参考 [FLARE 任务日志与地图事件提示](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference)；复用实际每日巡护条件，主地图名字与小地图提示同步，不改变战斗目标、行走或奖励规则。

**v2.5.0 居民每日巡护**：参考 [rAthena 每日委托等级门槛与回访](https://github.com/rathena/rathena/blob/master/npc/re/quests/quests_dicastes.txt)、[目标种类与计数](https://github.com/rathena/rathena/blob/master/db/pre-re/quest_db.yml) 与 [Veloren 居民委托](https://github.com/veloren/veloren/blob/master/CHANGELOG.md)，独立实现四个与真实主线认证衔接的每日野外巡护、合法地图路线、个人击败凭证及原居民回访。保留跨日任务，每完成日一次奖励，未复制项目代码或素材。

**v2.4.0 岚石高地进阶冒险**：参考 [FLARE 区域与难度递进](https://github.com/flareteam/flare-game/wiki/Codename-Empyrean-design-guide)、[区域连接设计](https://github.com/flareteam/flare-game/wiki/World-Layout) 与 [Solarus 独立场景挑战](https://github.com/solarus-games/zelda-roth-se)。原创第四个野区、两类敌人、两件进阶装备与夜铃第四幕认证，真实击败、材料锻造、装备和返访组成新成长闭环；阶段二只从下一次状态切换启用，不缩短已显示预警。保留普通小镇地形与23个地点的合法路线、前三幕凭证及个人存档隔离，未复制素材或新增模型调用。

**v2.3.0 动作战斗公平性**：参考 [CodingQuests Enemy AI 明确预警/命中/恢复状态](https://github.com/CodingQuests/godot-enemy-ai)、[GDQuest 真实命中/受击组件](https://github.com/gdquest-demos/godot-4-hitbox-hurtbox) 与 [FLARE Power 冷却/范围](https://github.com/flareteam/flare-engine/wiki/Power-Definitions)。原权威引擎中持续普攻每次强制反击且重置预警，四种怪实测 Lv.4 木剑守卫在第5次攻击前后倒下。原创独立敌方截止结算与守势时机，基础属性与所有游戏进度保持。确定性服务器基线中同样1次蓄力预警后每600ms攻击，守卫6击成功、剩43/54HP；不是保证实战伤害。只在真实来击且合法邻接结算，0 API。

**v2.2.6 冷却可见性**：参考 [Godot TextureProgressBar](https://docs.godotengine.org/en/stable/classes/class_textureprogressbar.html) 与 [godot-gameplay-abilities 的冷却生命周期](https://github.com/OctoD/godot-gameplay-abilities)，将实际冷却进度映射到既有 J 和闪避按钮底部，正数向上取整显示剩余时间，保持原世界隔离和输入节拍，不增加界面占地。

**v2.2.5 战斗控件时间一致性**：参考 [FLARE Power 冷却](https://github.com/flareteam/flare-engine/wiki/Power-Definitions) 与 [Godot 单调计时](https://docs.godotengine.org/en/4.4/classes/class_time.html)，将现有响应时间样本应用于客户端冷却和实际在线节拍调度，不修改服务端判定或缩短任何冷却；旧响应和失效样本仍使用原兼容路径。

**v2.2.4 预警时间基准**：参考 [Godot 单调计时](https://docs.godotengine.org/en/4.4/classes/class_time.html) 与 [MDN 高精度计时](https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/High_precision_timing)，独立于设备系统时钟，用当前实际权威状态响应的服务器时刻与浏览器单调时间差估算预警。跨档、失效、旧响应无样本不伪造倒计时；网络延迟仍可能影响显示，实际结算由服务器控制。

**v2.2.3 手机镜头安全区**：参考 [Godot Camera2D 的限位、偏移、平滑](https://docs.godotengine.org/en/4.5/classes/class_camera2d.html) 与 [GDQuest 2D 相机设计](https://github.com/gdquest-demos/godot-platformer-2d/blob/master/GAME_CONCEPT.org)。实际发现潮晶荒滩南缘英雄/守卫被触控按键遮住；在手机跟随进入下方危险遮挡区域时最小限度放宽相机侧的底边，额外深色区域不可交互，不修改真实地图或坐标，返回平滑。

**v2.2.2 蓄力预警**：参考 [CodingQuests enemy AI](https://github.com/CodingQuests/godot-enemy-ai) 的状态机 telegraph 与 [FLARE 动画帧计时](https://github.com/flareteam/flare-engine/wiki/Animation-Definitions)，给四种既有真实预警状态绘制独立原创蓄力姿态和地图/现有预警栏服务器时间倒计时（兼顾手机地图边缘）；到达截止时等待权威结算，不模拟命中或更改时序。

**v2.2.1 命中反馈**：参考 [FLARE combat text 与受击动画](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference) 和 [GDQuest 命中盒/受击盒](https://github.com/gdquest-demos/godot-4-hitbox-hurtbox)，将真实服务端命中、反击、击败的视觉反馈与挥剑完全分离。原创像素冲击环、击破提示、脚边受击反馈和静态无运动效果模式，不改任何实际战斗结算。

**v2.2.0 战斗响应重构（玩家14:57反馈）**：参考 [Godot Input](https://docs.godotengine.org/en/4.5/classes/class_input.html) 的按下边沿与持键状态分离、[GoInputBuffer](https://github.com/wokidoo/GoInputBuffer) 的有限寿命输入，以及 [FLARE Power Definitions](https://github.com/flareteam/flare-engine/wiki/Power-Definitions) 的动作冷却和目标校验。实际在隔离浏览器复现1.8秒持J仅1次、Shift+Tab误闪避和移动结算等待。原创实现物理按键状态、300ms单次攻击缓冲、500ms优先闪避缓冲、野区短路径同步、首个到达帧分发、X解除锁定与自动活怪优先。真实位置与550ms攻击/1800ms闪避冷却仍由服务端控制；空挥无请求、无凭据、无经验或资源增益。按键与触控统一用真实玩法验收，不复制参考项目代码或素材。

**v2.1.3**：参考 [FLARE 物品加入快捷栏并由实际库存验证](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference) 和 [原生药水快捷栏自动加入](https://github.com/flareteam/flare-game/blob/master/mods/fantasycore/items/types.txt)。原创 P 键和地图恢复药动作、真实数量及生命增益显示、明确一次消耗及短暂药瓶/恢复数字，不改变其他玩法或伤害结算。

**v2.1.2**：参考 [FLARE 定向冲刺与技能冷却](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference) 与 [Godot Action RPG 移动/闪避独立输入](https://github.com/rhian-cs/godot-action-rpg-tutorial)，原创 1–2 个合法格的主动闪避，采用真实权威移动路径、阻挡/怪物占格、个人时间冷却和敌人真实邻接判定，不提供无敌或生成攻击证据。

**v2.1.1**：实际移动/挥剑复核，参考 [Godot 方向挥击与恢复帧](https://github.com/EnderMRG/rogue-like) 与 [GDQuest 独立命中盒与伤害盒](https://github.com/gdquest-demos/godot-4-hitbox-hurtbox)。原创拆分角色动作与短暂固定剑弧，按合法已确认的挥击格绘制完整时长，不追加攻击、伤害或移动暂停。

**v2.1.0 自由动作战斗（12月29日玩家追加大版本反馈）**：调研 [FLARE 技能施放是否必须选目标、冷却](https://github.com/flareteam/flare-engine/wiki/Power-Definitions)，[Godot Action RPG 的 WASD/J 自由攻击](https://github.com/ryanito/godot-action-rpg)，[GDQuest 2D RPG 的多段挥剑与独立命中盒](https://github.com/DamienMSV/2D-RPG)，以及 [独立方向与挥击恢复帧](https://github.com/EnderMRG/rogue-like)。原先 J 被目标面板与选怪门控；原创将挥击动画、主动输入和真实伤害结算拆开，一直可练习挥剑、近身自动辅助目标或明确锁定、四方向三段视觉节奏、移动后权威位置、手机独立攻击与靠近入口。空挥不发请求，只有原服务端合法命中才改变数据；不复制他人实现或素材。

**v2.0.2**：实际试玩发现同格旅人与守卫重叠。参考 [RPGJS 图形和碰撞分离](https://docs.rpgjs.dev/classes/sprite) 和 [Godot 2D 图层绘制顺序](https://docs.godotengine.org/en/3.2/tutorials/optimization/batching.html)，原创仅跟随视图的同格双锚点和一致的鼠标判定、伤害文字与锁定圈，不改变服务器坐标、碰撞或攻击条件。

**v2.0.1**：参考 [FLARE 的独立技能冷却与动画节奏](https://github.com/flareteam/flare-engine/wiki/Power-Definitions) 及 [敌人移动和攻速属性](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference)，原创四类野怪的在线追击、预警、恢复时序，权威阶段决定真实攻击与画面预警环；不调整伤害或奖励，不复制源码或资源。下一步优先真实战斗操作体验。

**v1.3.1**：增加真实战意、按等级解锁的蓄力斩和明确技能力量取舍，使野外战斗从单键普攻向可选择技能发展；继续保持权威动作与个人存档。

**v1.3.3**：参考 [FLARE 敌人行为属性](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference) 中漫游范围、路点及被动战斗模式与 [BrowserQuest 历史浏览器 RPG](https://github.com/mozilla/BrowserQuest) 的权威场景状态。原创按世界时钟的合法闭合路线、受击停步、实际位置攻击判定和可见动作；为后续有范围的追击/脱战打基础，不复制源码或美术。

**v1.3.4**：参考 [RPG-JS](https://github.com/RSamaium/RPG-JS) 的实际地图事件和商店动作，把原装备服务作为齿轮工坊附近的场景内入口；合法抵达后才购买/锻造，保留其他工坊玩法和独立装备手册。

**v1.4（2026-12-29 00:00 JST 大版本）**：调研 [BrowserQuest Mob](https://github.com/mozilla/BrowserQuest/blob/master/server/js/mob.js) 的目标/出生地/脱战返回、[FLARE](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference) 的被动战斗和独立追击/停止距离，以及 [RPG-JS](https://github.com/RSamaium/RPG-JS/blob/v5/docs/api/client/rpg-client-engine.md) 的服务器验证动作意图、客户端负责视觉表达。旧小怪虽能巡逻，受击后一直停在原格且没有撤退反馈；采用原创按实际玩家步行更新的有界追击与按世界时钟逐格归位，和原有装备、恢复与掉落流程组成可安全来回的战斗体验。保留个人 PvE，未攻击不追、移动不强制扣血、不得进入小镇，不复制他人代码或素材。

**v1.4.1**：参考 [FLARE 小地图发布记录](https://github.com/flareteam/flare-game/releases) 的敌人与居民分层标记、[RPG-JS 实时地图实体状态](https://github.com/RSamaium/RPG-JS/blob/v5/docs/gui/engine-injection.md)，在已有小地图增加实际个人怪物位置和战斗状态，保持按需开启且不改变控制方式。

**v1.4.2**：参考 [FLARE 交易与出售价格设定](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference) 和 [RPG-JS 地图商店事件](https://github.com/RSamaium/RPG-JS) 的本地交易机制，真正接通掉落→集市星币→工坊装备的循环。原创固定低价、一份明确交易、当前锻造需求提示与个人存档隔离。

**v1.4.3**：借鉴 [FLARE QuestLog/defeat_status](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference) 的实际任务状态与击败条件、[Luanti mod-tasks](https://github.com/AntumLuanti/mod-tasks) 的个人任务日志机制，把原有可战斗野区和居民砾石的面对面委托连成第一个完整冒险任务。接取后真实击败、返访认证、独立玩家奖励与可回忆凭证；后续扩展分阶段成长故事，不复制源码或素材。

**v1.4.4**：参考 [FLARE 的任务日志与实时地图事件](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference) 和 [RPGJS 地图事件](https://docs.rpgjs.dev/guide/create-event) 的实际接触与明确动作原则，原创将训练阶段接入已有地图导航；按真实怪物位置和合法路线择近，不增加管理界面，不自动攻击。

**v1.4.5**：参考 [FLARE 装备与攻击属性](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference) 及 [BrowserQuest 的生命和武器护甲界面](https://github.com/mozilla/BrowserQuest/blob/master/client/index.html)，把属性变化与当前战斗风险放进既有冒险界面，原创按服务器当前实际伤害估算普攻击数和反击损失，而非单纯展示装备面板数值或自动操作。

**v1.4.6**：参考 [FLARE 按方向组织角色装备图层](https://github.com/flareteam/flare-game/blob/master/mods/fantasycore/engine/hero_layers.txt) 及其 [角色装备渲染属性](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference)，原创可辨识武器与甲胄像素图层并根据真实命中凭证短暂改变角色朝向。未复制任何外部美术或代码。

**v1.4.7**：参考 [FLARE 地图的地面与碰撞分层](https://github.com/flareteam/flare-engine/wiki/Map-Files) 和 [Tiled terrain 过渡](https://doc.mapeditor.org/en/latest/manual/terrain/) 的场景设计原则，原创苔林、暮影林、潮晶荒滩低矮像素地表；仅依据实际合法格着色，保留道路、森林碰撞和原有游戏行为。

**v1.4.8**：参考 [Cyber Survivor 的首次击败图鉴](https://github.com/tylertech234/cybersurvivor) 与 [JS-Dungeon 的战斗、锻造和图鉴循环](https://github.com/DarioFGonzalez/JS-Dungeon)，原创个人持久击败证据及按需冒险手册收录，独立于共享居民、其他玩家和物品库存，不复制素材或源码。

**v1.4.9**：参考 [FLARE 掉落尸体与敌人目标生命周期](https://github.com/flareteam/flare-engine/blob/master/RELEASE_NOTES.txt)、[RPGJS 合法障碍绕行](https://docs.rpgjs.dev/api/movemanager)，把主动结束一场战斗后的下一只真实活怪选择与合法路线接到现场 HUD，不连续攻击、不强制移动。

**v1.4.10**：参考 [FLARE 原生锻造与掉落定义](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference) 和 [JS-Dungeon 敌人掉落与锻造链](https://github.com/DarioFGonzalez/JS-Dungeon)，原创按实际库存缺口、级别和野怪当前位置提供材料来源路标，连接现有工坊与野外玩法而不复制代码或素材。

**v1.4.11**：参考 [FLARE 格挡技能与冷却](https://github.com/flareteam/flare-engine/wiki/Power-Definitions) 和 [GAS SlashRPG 的防御与消耗型能力](https://github.com/iSkippeRua/GAS_SlashRPG)，原创适配现有主动攻击/反击的守势斩；仅当前明确的一击减伤，重用战意和冷却，不新增强制战斗或持久增益。

**v1.4.12**：参考 [FLARE 安全休整与生命恢复](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference) 和 [RPGJS 明确恢复动作](https://docs.rpgjs.dev/commands/parameter)，连接战后受伤→最近合法安全区→地图内明确恢复。保留现有服务器半径校验与手动操作，不复制实现或美术。

**v1.4.13**：参考 [FLARE NPC 任务标记](https://github.com/flareteam/flare-engine/blob/master/RELEASE_NOTES.txt) 与 [QuestFramework 条件任务](https://github.com/purrplingcat/QuestFramework/blob/master/docs/content-pack-guide.md) 的场景发现设计，在真实砾石名牌和现有附近交谈中显示当前个人委托阶段，保持玩家明确交互与服务器凭证。

**v1.4.14**：参考 [FLARE 固定掉落与经验表](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference) 和 [敌人等级经验收益机制](https://github.com/flareteam/flare-engine/blob/master/RELEASE_NOTES.txt)，复用已有本地真实固定收益与上限，给现场选择目标时提供显式的胜利条件收益预览。

**v1.5 大版本（2026-12-29 06:00 JST）**：调研 [Rejects Quest Mod 的前置任务链](https://github.com/fauxdetox/Rejects-Quest-Mod)、[FLARE 的任务状态/装备门槛](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference)、[Luanti mod-tasks 的个人任务进度](https://github.com/AntumLuanti/mod-tasks) 与 [RPG-JS 权威场景、事件及装备](https://github.com/RSamaium/RPG-JS)。原先初次训练结束后，刷怪、升级和锻造没有明确的长程目标。本次原创三幕故事，以实际居民面对面委托、真实指定装备、击败证明与返访认证连接现有玩法；地图路径随准备/接取/战斗/提交动态变化，不复制他人代码、美术，不把规则状态当作居民目击，也不增加模型调用。

**v2.0（2026-12-29 用户直接要求大版本）**：研究 [BrowserQuest 怪物目标与归位](https://github.com/mozilla/BrowserQuest/blob/master/server/js/mob.js)（独立目标状态、出生与重生）、[FLARE 敌人行为/攻击能力](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference)（攻击范围、攻击状态与 AI 触发分离）和 [RPGJS 自定义按键](https://docs.rpgjs.dev/guide/inputs)（输入到语义动作、桌面键与触控可同时支持）。玩家反馈现有攻击像点击面板、锁定不方便、常驻成长与任务信息不足、希望 J/K/L 以及小怪主动攻击移动。原创改造为独立常驻玩家状态、小而明确的目标/任务面板、右下触控战斗键、目标循环及视觉环；服务器为单个个人主动威胁处理在线警戒、合法追击、预警/恢复节拍和实际攻击。不把离线时间当战斗，不改旧玩家奖励与个人存档边界。为了保留旧守势反击的收益，手动攻击当前威胁后自动攻击恢复冷却，不同时瞬间扣血。

**v1.6.1**：参考 [FLARE 商人库存和价格](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference)，将现有蜜果面包柜台接到旅行餐手册和冒险近场交互，真实路线、1份明确交易和实际库存共用原服务器，不新增商店经济或消耗API。

**v1.6（2026-12-29 12:00 JST 大版本）**：研究 [Veloren 的食物恢复设计](https://veloren.net/blog/devblog-127/)（食物是战斗间的恢复资源）、[FLARE 的携带物分类](https://github.com/flareteam/flare-game/blob/master/mods/fantasycore/items/types.txt)（药水和普通消耗品保留差异）及 [RPGJS 的消耗品定义](https://docs.rpgjs.dev/database/item.html)（实际物品使用与参数效果绑定）。星灯已有种植、钓鱼、咖啡馆和野外战斗，但食材仅用于居民/销售，战斗补给完全依赖药水或回城。原创选择野区脱战使用实际已有料理，避免把食物变成战斗中免费替代药水；从手册的真实原料指引进入原有地图操作，料理明确双用途，地图中的补给和主线风险提示按真实库存选择，服务器明确扣除同一份餐。保持原私人经济与 NPC 生活，不复制源码或美术。

**v1.5.2**：参考 [FLARE HP 与伤害属性](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference) 以及 [RPGJS HP 恢复参数](https://docs.rpgjs.dev/commands/parameter)，避免主线练级指引把低血量玩家引向普攻必败的高等级野怪。按当前真实属性和合法路径推荐可存活目标，不足时明确指向已有免费休整；没有自动行为或战斗机制变更。

**v1.5.1**：参考 [RPGJS 的背包装备动作](https://docs.rpgjs.dev/commands/item) 与 [FLARE 独立库存及商人交易](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference)，修正三幕主线已拥有装备的导航：就地明确装备，未获得才提示走工坊，保持原服务器条件。

## 参考项目（不是当前依赖）
| 项目 | 可借鉴的机制 | 本项目拟实现 |
|---|---|---|
| [BrowserQuest](https://github.com/mozilla/BrowserQuest)（历史浏览器 MMORPG 实验） · [RPG-JS](https://github.com/RSamaium/RPG-JS) · [Monster World](https://github.com/beknar/Monster-World) | 场景内动作、服务器权威成长、城镇装备→野外战斗→战利品 | v1.3 原创小怪与像素美术、个人 PvE、等级、装备和锻造；未来逐步优化怪物行动及多人合作 |
| [AI Town](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) | 共享世界状态与独立 Agent 逻辑、位置/会话 tick 分离 | 路径与行为连续、NPC 见面才交谈；保持服务器校验状态 |
| [Generative Agents](https://github.com/joonspk-research/generative_agents) | 观察、记忆、反思和规划 | 事件重要性、时效性、相关性检索；周期反思并保存证据 ID |
| [AgentVerse](https://github.com/OpenBMB/AgentVerse) | 多 Agent 仿真和协作 | 居民之间有不同目标、协作或关系，不仅玩家问答 |
| [Watchdew Valley](https://jnadro.itch.io/watchdew-valley) / [Harvest Duo](https://github.com/Intelisgod/harvest-duo) / [Luanti Farming](https://github.com/luanti-org/minetest_game/wiki/Farming) | 场景内明确操作、种子选择、真实生长阶段与工具反馈 | v1.2 直接田边播种、浇水、收获；保留原规则，不复制代码或素材 |
| [Luanti Minetest Game](https://github.com/luanti-org/minetest_game/blob/master/mods/farming/init.lua) | 作物生长阶段、种子与收获物、加工配方 | 个人农田、世界时钟成熟、未来连接烹饪制作 |
| [Rejects Quest Mod](https://github.com/fauxdetox/Rejects-Quest-Mod) | NPC 需求、接取与实际库存交付、可重复任务 | 随游戏日期轮换，物品/奖励/记忆依据引擎状态 |
| [MineClone5](https://github.com/minetest-mods-camp/MineClone5) | 收集物品和按格自由建造 | 个人小屋、固定格设施、独立家具所有权（自有规则和美术） |
| [Luanti 游戏扩展菜单讨论](https://github.com/luanti-org/luanti/issues/7868) | 将成就与库存分开呈现，提供独立入口 | 独立图鉴栏、成就进度、回到对应玩法 |
| [Ethereal](https://github.com/AntumLuanti/mod-ethereal) | 水域/生态区差异化鱼种 | 池塘和码头各自鱼种与等候时间，鱼获交易（自有规则与美术） |
| [FLARE](https://github.com/flareteam/flare-engine/blob/master/src/MenuVendor.cpp) | 独立商品、库存与交易界面 | 服务端固定商品与价格，背包、交易、任务奖励分离 |
| [agentWorld](https://github.com/philippe-ths/agentWorld) | 基于世界快照的结构化行动 + 无头仿真评估 | 可重放的确定性场景测试和代理行为指标 |

**v1.2.1**：在共享世界真实日程继续时保护中断的附近聊天草稿，保留原互动距离和个人隐私；通过原生 [dialog close/cancel 行为](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/close_event) 统一关闭及 Escape 处理，双模拟身份实际验证。

**v1.2.2**：参考 [AI Town](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 的实际共享会话与 [Generative Agents](https://arxiv.org/abs/2304.03442) 的真实社交观察，复用既有会话镜头；主地图仅在实际会话进行时显示入口，不添加常驻管理组件。桌面和手机真实规则会话验证，旅行者位置不变。

**v1.2.3**：借鉴 [Gone Fishing](https://github.com/SkyWalker541/Gone-Fishing) 的浮标咬钩视觉反馈与 [Yapshire](https://github.com/hsiangnianian/yapshire) 的场景内浮标和多人钓鱼表达。采用原创轻量像素浮标，由当前个人真实鱼线状态驱动；无需复制美术、模型、物理或声音。

**v1.2.4**：参考 [Fishing Hol](https://github.com/battlejoose/fishingHolBuild) 的保留或放归鱼获选择和 [Hook](https://github.com/Steven-Tio/hackNC_2022) 的鱼类保护表达；将已有合法放流机制放在地图鱼线窗，实现无需管理抽屉的实际选择，保持原存档和捕获证据。

**v1.2.5**：参考 [Ethereal](https://github.com/AntumLuanti/mod-ethereal) 的水域与鱼种限制及 [Gone Fishing](https://github.com/SkyWalker541/Gone-Fishing) 的明确饵具选择和场内操作，原创地图内抛竿选择与已有浮标、原收竿/放流形成一条完整循环；书册仍可按需打开，原规则与各存档保持。

**v1.2.6**：参考 [Farmer’s Delight](https://github.com/vectorwing/FarmersDelight/wiki/Getting-Started) 的实际料理台与多种原料，以及 [Slow Life Farm](https://github.com/paz522/slow-life-farm) 的种植、料理和生活请求连贯设计；在主地图复用现有咖啡馆料理配方和权威动作，不另造库存。桌面和手机实际从种萝卜与钓鱼衔接完成暖汤。

**v1.2.7**：延续生活模拟项目的「料理 → 照顾居民」思路，把原爱心餐架并入现场咖啡馆料理台，保持实际供餐证据、每日共享上限及个人背包隔离。

**v1.2.8**：让居民原剧情从真实面谈开始和结束，接取、制作、实际用餐、原奖励按既有凭证逐步进行，减少管理界面。

**v1.2.9**：持有餐食时，从真实居民需求生成地图名字牌和附近交谈提示，强化游玩中发现和行动，不再依赖需求列表找人。

**v1.2.10**：把不可见的餐架库存转为咖啡馆外墙真实像素柜，并在原附近玩法提示共享状态，让世界场景本身呈现生活变化。

## 玩家反馈后的计划优先级（2026-12-24 17:24 JST）
- **v0.2.2 自动生活入口（实现，验证通过）**：首次进入自动启动零成本规则模拟，晨间居民立即外出活动，真实模型仅玩家显式开启；自动推进、刷新暂停、AI 切换已实测。
- **v0.2.1 寻路与近距离交谈（实现，离线验证通过）**：每轮沿合法路线最多移动五格，途中目的地与行动跨存档继续，先走到两格以内才发生对话；目标与到达事件可见，会话在地图显示提示，批量模型一次调用。
- **v0.3.0 扩大世界地图（实现，验证通过）**：40×30 地图、13 处地点、河流及两座桥，原创不同地标、前后端地图共享、全图和跟随视角，全部新增地点可达且旧坐标不变。
- **v0.3.1 清晰地图字体（实现，验证通过）**：地图文字独立 HTML 层，固定字号且不随 Canvas 缩放，视觉回归已检验。
- **v0.4.0 八位居民及连续玩家控制（实现，验证通过）**：八位有独立职业日程与可辨认外观的默认居民，保留原自定义居民和存档、3 个自定义名额；键盘按住连续移动、合并路径校验同步，松开停止。模型缺失计划按规则补全，保持一次批量请求。
- **v0.5.0 共享公共小镇（实现，验证通过）**：独立公共存档，多个玩家可观察共享居民时间和事件；私人聊天与任务隔离，个人小镇保留旧档。公共世界节拍并发锁、每账号 50／全站 500 的原子计数。
- **v0.5.1 多人体验**：独立每秒位置同步、在线玩家列表与角色外观、靠近挥手及明确公开频道；模型额度与私人存档不变。
- **v0.6.0 引擎与模型解耦（历史实现，v0.24 更新为两分钟）**：权威 7 秒无模型推进和 45 秒低频 AI 规划并行，单飞租约与跨账户自动节拍，最新状态合并有效意图、六步/60 秒过期，隐藏/暂停不新增调用。
- **v0.7.0 NPC 会话状态机与证据记忆**：实际近距离打开、下一步继续、结束归档，同主题冷却，AI 提议短期等待相遇，真实事件 ID 作为主题依据。
- **v0.8.0 中文长期记忆检索**：正相关性门控、汉字二元组及实际任务别名，分区持久证据与最近上下文；固定旧任务口语化查询 Recall@3 1/4→4/4，未知返回空，60 次日常写入后仍保留关键记录。
- **v0.9.0 生活支线与星币经济**：领取果篮、交付一次性奖励、买面包、赠送居民并提升好感；独立个人背包和私密交易日志，严格服务端校验及并发写入。
- **v0.10.0 地图任务追踪**：独立任务阶段/移动居民目标、地图标记、合法最短路径至互动范围、清晰在途反馈、可取消和跨世界独立。
- **v0.11.0 生活生产**：个人星莓田、购买种子播种、定时成熟、收获入包、集市售卖，三种地图作物状态及服务端校验。
- **v0.12.0 烘焙及偏好**：连接农田、商店和烘焙配方，消耗原料制作星莓挞，依据居民偏好赠礼 +7/+10，真实记忆可检索。
- **v0.13.0 休闲钓鱼**：两处钓点、世界时钟咬钩、个人鱼线、收竿入包、集市售卖，57 项测试及浏览器交易验证。
- **v0.14.0 生活收藏**：5 种物品图鉴、6 项个人成就，实际获取和赠礼记录、旧档保守补记，消耗后依旧保留；61 项测试与浏览器成就持久化验证。
- **v0.15.0 个人小屋**：5×4 格独立室内，三类家具在工坊购买，近距离摆放、收回和更换位置；64 项测试和浏览器刷新验证。
- **v0.16.0 居民日常委托**：三类按日期轮换的真实物品交付、接取/完成、地图追踪、每人每天一次、居民实际回忆及独立证据，67 项测试与浏览器完整流程。
- **v0.17.0 多人协作事件**：三位不同旅人每日各点一盏广场星灯，共享进度、地图灯光、唯一庆祝事件，午夜轮换；69 项测试及浏览器验证。参考 [Colyseus](https://github.com/colyseus/colyseus) 的服务端权威多人状态设计，保留现有 D1 CAS，不引入新框架。
- **v0.18.0 丰富农田与生产**：新增日光萝卜、月光花三种作物选择，真实收成、差异化售价及花礼偏好；图鉴 7 种、成就 7 项，原 5 种基础收藏成就不变。参考 [Ethereal](https://github.com/AntumLuanti/mod-ethereal) 的多样化生态资源概念，独立原创规格。71 项测试及浏览器验证。
- **v0.19.0 天气与季节**：7 游戏日一季、四季草木、稳定逐日天气与三日预报、雨雪效果、真实日历日志和 NPC 天气问答。74 项测试及浏览器午夜切换与刷新验证。参考 [Climate API](https://github.com/t-affeldt/climate_api) 与 [Regional Weather](https://github.com/t-affeldt/regional_weather) 分离气候状态与视觉效果的设计，原创轻量日历。
- **v0.20.0 天气感知居民行为**：雨雪天按人物职业和偏好调整非必要室外休闲，保留工作、休息和在途行为；真正相遇时根据天气与实际目标交流，每对每日天气话题只一次，真实日历证据。参考 [AI Town 架构](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 的状态驱动行为与独立引擎验证思想。77 项测试及浏览器验证。
- **v0.21.0 居民关系网络**：非零稀疏图、双向好感分数、键盘筛选、真实会话或共同快照、个人好感独立。根据 v0.20.0 本地仿真，8 名 NPC 三个游戏日分别约 6/6/7 对非零关系（总 28 对），不强行绘制 28 条边或过滤低分正向关系。参考 [AI Town 架构](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 的会话记忆、[W3C 图表文字替代](https://www.w3.org/WAI/tutorials/images/complex/)。80 项测试及浏览器验证。
- **v0.22.0 关系感知社交选择**：基于双向真实关系的自由时间短途会面，合法路线不超过 10 格、天气/职责约束、有限偏好与陌生居民机会、真实邀约证据。参照 [AI Town agent operations](https://github.com/a16z-infra/ai-town/blob/main/convex/aiTown/agentOperations.ts) 的活动和对话分离思想。83 项测试通过；三天规则仿真保持 6/6/7 对非零关系，新出现真实会面。
- **v0.23.0 居民专属故事委托**：原创夜铃的月光标本，接取→种植或已有月光花→观星台加工→回访夜铃，真实日记结尾和独立故事记忆，按角色保存、午夜不重置。参考 [Generative Agents](https://arxiv.org/abs/2304.03442) 的经历与后续行为连接思想（本章节为确定性原创剧情，而非模型生成）。86 项测试及浏览器完整流程。
- **下一轮：扩充默认居民与职业生态**。新增两位有鲜明职业、喜好、日程和可辨识原创外观的居民，旧个人及公共存档安全增量迁移，保留玩家自定义角色和既有关系，模型计划容错。
- 完成居民扩充后按 AI Town 架构将高频移动模拟与低频 LLM 决策解耦，完善邀请/走近/加入/多轮对话/结束状态机（维持成本上限），再恢复中文记忆检索和长期记忆优化。

## 原始计划（顺序已调整）
- **v0.2 社交互动（实现，离线验证通过）**：共处时生成 NPC 间对话，而不是只显示相遇；体现每位角色的目标与短历史，每步最多一组，两人同地且非休息、三轮冷却，单批模型响应包含可选双向对话；无效回复自动回退规则，不增请求数；已测试分离、冷却、旧存档、记忆、一次调用和规则零调用。真实模型新增 JSON 字段待实测。
- **v0.3 记忆系统**：更稳健的中文检索、事件重要性、近期与长时记忆分层、记忆证据 ID 和定期总结；测试旧任务在多轮后仍可准确回忆。
- **v0.4 游戏性**：引入饥饿、疲劳、兴趣、天气、商店、小物品和任务链。所有金币和资源由引擎决定。
- **v0.5 可观测性与体验**：改进地图布局、人物像素动作、手机操作、居民日程、关系图谱、模拟速度选项；新增回放式评估与 token 用量统计。
- **后续研究**：独立多 Agent 规划与批量策略对比、异步调度、向量或混合记忆、长期一致性评估，优先用轻量方案、保持成本可控。

版本号为路线规划，未完成的内容不会被描述为已实现功能。维护时根据玩家反馈调整优先级。

- **v0.24.0 低成本真实大模型世界驱动**：批量规划自动间隔两分钟、引擎每 7 秒推进；模型可安排陌生居民的自主会面和主题，由引擎验证实际抵达并记录真实记忆。公共服务器节拍、个人 50/全站 500 API 次数上限不变；后续可逐步实现其他有状态、可验证的 NPC 协作目标。90 项测试，本地模拟浏览器确认模式与持续执行。参考 AI Town 的世界与 agent 执行分离、Generative Agents 的计划和记忆连接。

- **v0.25.0 AI 连续生活计划**：参考 [Generative Agents 的 persona scratch 日程状态](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/scratch.py) 与 [AI Town 引擎/Agent 分离](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，模型同批可给最多两个居民两站行动，先真实抵达、停留，再实际前往后继地点；记录真实里程碑及记忆而不是伪造目标完成。94 项测试和模拟浏览器验证；后续尝试模型提出经服务器模板验证的可玩生活委托。

- **v0.26.0 AI 动态日常委托**：借鉴 [Rejects Quest Mod](https://github.com/fauxdetox/Rejects-Quest-Mod) 的配置化 NPC 委托和 [QuestFramework](https://github.com/purrplingcat/QuestFramework/blob/master/docs/content-pack-guide.md) 的每日物品交付；真实模型只负责从八个已校验模板选择明日计划，目的是让居民的需求与世界生活相关。今日锁定不覆盖存档，次日真实开放、玩家必须持有并交付物品才得到固定奖励。98 项测试与本地模拟完整浏览器流程。下一步继续增强 NPC 生活、角色和地图多样性。

- **v0.27.0 十位原创居民**：参考 [AI Town 角色数据](https://github.com/a16z-infra/ai-town/blob/main/data/characters.ts) 的独立人物配置与 [Generative Agents persona 日程](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/scratch.py)，新增原创画师绘溪、邮差小邮，独立日程、天气适应、像素外观和 AI 委托。旧私人/公共 schema 3 安全补员且保持自定义名额，102 项测试，浏览器十人显示和关系图验证。接下来优先扩大并丰富地图、增加新生活区域与更清晰的视角。

- **v0.28.0 新地图与生活区域**：借鉴 [AI Town 地图配置](https://github.com/a16z-infra/ai-town/blob/main/README.md) 和 [Flare map collision/render 分层](https://github.com/flareteam/flare-engine/wiki/Creating-a-Map-in-Tiled)，共享地理配置扩至 50×36，新增四处地点与第三座桥，保留旧区域全部碰撞与坐标，东/南分区视图使大地图可读可探索。106 项测试，浏览器实际跨新区移动。下一阶段丰富探索玩法，新增独立个人旅行图鉴或场景互动。

- **v0.29.0 地标旅行图鉴**：参考 [Palworld Interactive Map 的地点发现标记](https://github.com/ARXII-13/Palworld-Interactive-Map) 与 [Luanti Game Extras](https://github.com/luanti-org/luanti/issues/7868) 的成就独立入口，原创实现 17 地标个人盖章（必须靠近真实地点）、三大区域、全镇漫游徽章、地图标记和持久化，旧档不伪造历史，公共/个人及玩家私人记录隔离。111 项测试，浏览器真实走到新区、盖章、刷新与切换存档。下一步让特色地点拥有可玩的互动活动。

- **v0.30.0 游戏内星光邮局**：参考 [Mail Framework Mod 的条件信件](https://github.com/Digus/StardewValleyMods/blob/master/MailFrameworkMod/Letter.cs) 与 [Luanti 游戏内个人邮件存储](https://github.com/mt-mods/mail)，原创四封真实进度解锁的虚构居民信件、邮局实际领取/私人已读状态、事件依据与聊天状态，修复 AI 私聊后 quota 显示。115 项测试及浏览器完整两封信件流程。下一轮可扩展林间茶亭的独立互动与料理。

- **v0.31.0 林间茶亭与星莓茶**：参考 [Custom Crafting Stations 的地点绑定配方](https://github.com/ChroniclerCherry/stardew-valley-mods/blob/master/CustomCraftingStations/docs/README.md)，复用现有权威原料/容量/库存、近距离工位和收藏；原创茶饮与角色偏好，南区图鉴入口，8 项生活物品与 8 项成就。117 项测试、浏览器种植→冲泡→赠礼→刷新成功，真实模型 0 次。后续优先让更多居民拥有可实际观察到的日常活动、任务和独立生活需求。

- **v0.32.0 居民自主休整**：参考 [Agora 的需求驱动居民](https://github.com/nicolagheza/Agora) 与 [agent-city 的体力和房屋恢复](https://github.com/ErikBjare/agent-city)，原创就近休整、低阈值触发和高阈值恢复，权威位置、实际开始/完成记忆及进度卡；真实模型计划仍由引擎保护，120 项测试和自然一天浏览器验证通过。下一轮考虑更多天气、工作与居民需求之间的可观察联动。

- **v0.33.0 每日职业生活**：参考 [Generative Agents 的实际执行闭环](https://github.com/joonspk-research/generative_agents) 与 [smallville-2 的有界日程执行](https://github.com/rhapsodic-legacy/smallville-2)，原创可验证职业活动与每天完整停留计时，不制造虚假收入和库存；全镇共有进度与个人档案、聊天证据、最近 7 条完成记忆。123 项测试及浏览器工作→记录→聊天→刷新验证。下一轮在实际职业活动基础上考虑居民生活日记/跨日反思或自主经济。

- **v0.34.0 居民日记**：参考 [Generative Agents 记忆、反思与规划](https://arxiv.org/abs/2304.03442) 与其 [开源实现](https://github.com/joonspk-research/generative_agents)，以有界、零额外请求的真实事件摘要为第一步；每日最多三项事实、七份历史、事件依据、对话回忆和模型简短历史上下文，公共私聊严格隔离。126 项测试及午夜归档、询问、刷新浏览器验证通过。下一轮可让职业活动实际推动小镇生产或居民协作。

- **v0.35.0 居民自主经济**：参考 [Agora 的 NPC 需求与生产交易](https://github.com/nicolagheza/Agora) 和 [population_simulator 的账本约束](https://github.com/morriartie/population_simulator)，原创每日职业补贴、蜜芽生产、居民真实到店自助交易、币转移与消耗、体力恢复，NPC 经济与玩家商店隔离。129 项测试、浏览器自然销售两笔核实成功。下一步可增加受库存和需求约束的实际采购行动。

- **v0.36.0 主动采购行程**：参考 [AI Town 真实移动至目标的引擎约束](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Agora 需求驱动的购买](https://github.com/nicolagheza/Agora)，原创体力/余额/库存/日程共同限制的短程采购，规则和模型均可提出，实际执行才结算。132 项测试、自然浏览器采购及刷新通过。下一步可做更明显的城市经济与居民生产链联动。

- **v0.37.0 果园到面包房的供应链**：参考 [Brunnfeld 的材料与职业生产流程](https://github.com/marcopatzelt/brunnfeld-agentic-world) 和 [Agora 的生产与交易](https://github.com/nicolagheza/Agora)，原创职业产出→真实供货→真实原料扣减→额外烘焙，资金库存有界，玩家经济独立。135 项测试与浏览器自然工作日验证。下一步考虑全镇经济面板与居民交易可视化，让生活世界的发展更一目了然。

- **v0.38.0 小镇经济总览与账本**：参考 [population_simulator 的守恒核对与账本](https://github.com/morriartie/population_simulator/blob/main/README.md) 与 [OpenTTD 运输经济](https://github.com/OpenTTD/OpenTTD)，原创 NPC 资金库存实际数值、七日账本、供货链和可核实事件；不混入旅人个人存档或补写旧历史。138 项测试及真实浏览器跨日/刷新验证。下一轮优先可见世界与玩家体验优化，例如地图上的居民行动标签、快捷追踪或更清晰的路线。

- **v0.39.0 居民观察镜头**：参考 [AI Town 的移动与地图架构](https://github.com/a16z-infra/ai-town) 和 [CrowdSimulation 的选中角色路径可视化](https://github.com/ALI-P48/CrowdSimulation)，原创只读观察视角、实时真实路线、动作标签与旅人控制独立，避免与任务路线冲突。140 项测试、浏览器实际跟随绘溪及键盘恢复验证。下一步可改善手机触控/快捷接近或地图人物信息层。

- **v0.40.0 触屏方向键**：参考 [Godot TouchScreenButton](https://docs.godotengine.org/en/latest/classes/class_touchscreenbutton.html) 的触控游戏按钮及 [MDN Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events)，复用连续玩家移动引擎，支持独立指针释放及取消；143 项测试，浏览器长按 8 格、点按 1 格、存档验证，真实手机待验证。下一步可改善地图标签密度和快速定位。

- **v0.41.0 清晰地图标签与居民定位**：参考 [Mapbox 标签碰撞与优先级](https://docs.mapbox.com/help/dive-deeper/optimize-map-label-placement/) 与 [AI Town 权威地图状态](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创屏幕像素避让和当前居民地点列表；145 项测试，实测标签重叠 2→0 且一键观察不改变旅人位置。下一步优先玩法纵深，例如居民独立需求/购物或居民动态事件筛选。

- **v0.42.0 生活亮点与事件日志**：基于实际96步无玩家操作的规则仿真，发现100条事件窗口中普通出发/抵达占比高，容易淹没职业、交易与会话。参考 [W3C 状态消息](https://www.w3.org/WAI/WCAG21/Understanding/status-messages) 的不抢焦点原则，原创结构化事件过滤、真实参与者与证据 ID，保留全部时间顺序与私有记录隔离。148 项测试、浏览器自然模拟与日志到观察验证通过。下一步考虑更有变化的居民自主生活行为。

- **v0.43.0 饱腹与自主用餐**：参考 [Agora 需求驱动贸易](https://github.com/nicolagheza/Agora) 与 [SimTale 个体需求](https://github.com/cookieukw/SimTale)，饱腹独立于体力，实际定时衰减，库存/余额/可达日程约束下的真实采购及每日独立家中简餐；151项测试，浏览器自然饥饿采购及真实用餐通过，无额外模型请求。下一步可观察长期饱腹、职业与物资供需的平衡，并丰富居民独特的自主行为。

- **v0.44.0 社交需求**：参考 [SimTale 独立需求和真实相遇](https://github.com/cookieukw/SimTale) 与 [Agora 需求驱动住民交流](https://github.com/nicolagheza/Agora)，原创社交满足度与有界会面选择，仅实际双向交流后增加。保留工作、休整、采购及模型连续行程，取消不产生虚假满足度。154项测试及自然四日浏览器验证。未来优化班次共闲机会和长期平衡，避免部分居民长期没有社交机会。

- **v0.45.0 邻里短问候**：参考 [Generative Agents 日程与社交交互](https://github.com/joonspk-research/generative_agents) 的独立活动，针对七日无玩家仿真长期社交不平衡，原创双向短问候、实时邻近校验、冷却、与长会话和工作并行。对比 v0.44 同样336步，零社交满足居民步数813→496，平均42.18→50.83，19次问候覆盖10位居民，长会话71及职业60次保持不变。157项测试和实际浏览器验证。未来考虑让玩家拥有更多场景互动与探索目标，并继续监测长期供需。

- **v0.46.0 地标地点指南**：参考 [FLARE 地图热点](https://github.com/flareteam/flare-engine/wiki/Map-Files) 与 [AI Town 移动及真实状态](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创17个地标服务目录、可点击建筑主体、局部地图预览、真实在场与在途居民、合法路径及盖章。160项测试与实际浏览器浏览、到访及商店/邮局入口验证；保留原交互规则。下一步增加玩家新的探索目标或场景内实际互动。

- **v0.47.0 水岸漫游三站**：参考 [Flare 任务状态及探索奖励](https://github.com/flareteam/flare-engine/blob/master/RELEASE_NOTES.txt)，原创有序实际到访、事件时间进度与一次性奖励；与地标图鉴独立，公共角色并发及私人记录隔离。163项测试与真实浏览器三站跨桥、刷新验证。下一步丰富景点的可玩小活动或居民专属故事。

- **v0.47.1 开源贡献者验证**：参考 [AI Town 本地运行说明](https://github.com/a16z-infra/ai-town/blob/main/README.md)，明确本地免费预览与真实生产认证的差异，去除构建 Bash 依赖、默认安全回环监听、全新无密钥 HTTP smoke 和公开仓库只读离线 CI。164项本地测试。下一轮继续玩家可见玩法，例如居民故事或景点活动。

- **v0.48.0 自然观察手册**：参考 [CALMQUEST](https://github.com/dkiplikurniawan/calmquest) 的低压力自然探索思路，原创基于实际时段、天气与地标位置的五种景象日志，地点与探索入口、长期收集、零额外请求，167项测试和真实浏览器跨日雨天验证。下一步丰富居民专属故事或角色个性与生活目标。

- **v0.49.0 绘溪的风景明信片**：参考 [StardewPenPals 个性化居民任务与交付](https://github.com/focustense/StardewPenPals/blob/master/README.md)，原创从真实自然记录选择两页→实际画室制作→回访居民的完整独立故事、私有记忆和一次奖励；170项离线测试与真实浏览器完成、回忆及刷新验证。下一轮可优先优化世界自主性或玩家入门体验。

- **v0.50.0 居民持续三日目标**：参考 [Worldloom 目标、执行与验证因果链](https://github.com/IotA-asce/worldloom) 的公开设计说明，原创三日适应性目标与实际两日证据积累，既有模型上下文和合法候选偏好；七日自然仿真17个目标完成、原职业及社交经济事件数不变。173项测试和浏览器完成证据。之后可考虑更丰富的个人目标模板、实际目标驱动的短期独立计划。

- **v0.51.0 生活目标主动约见**：参考 [AI Town 引擎验证的会面与 walk-over](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创将三日目标链接至有界候选和真实会面，因果事件证据、取消与不重复进度，14日2次真实目标约见且工作和会话数不变。176项测试及自然初始夹具浏览器验证。后续可扩展职业目标主动行动或不同居民的可观察个人爱好。

- **v0.52.0 角色专属休闲爱好**：参考 [AI Town](https://github.com/a16z-infra/ai-town) 的角色自主生活，原创低优先级兴趣短程真实到访、半小时停留证据及取消，优先保障日程与居民经济。179项测试；14日实际爱好4次，原职业和目标约见未下降，长会话少1次。下一轮考虑增加玩家参与居民生活的自然交互或新手引导。

- **v0.53.0 职业专注窗口**：基于实际14日仿真发现蓝团职业时间被长会话抢占，原创单个30分钟末段专注、下一轮真实接近重新尝试交流，保护玩家聊天和短问候。职业目标19/23→20/23，职业119→120、长会话140和对话组合17不变，182测试与真实浏览器验证。下一步可考虑新手引导或更多玩家参与居民生活的可玩互动。

- **v0.54.0 新手旅行指南**：参考 [Greens](https://github.com/fernforge-arcade/greens) 的目标提示与教程导引，独立原创四个真实存档里程碑、下一步快捷操作、自由顺序及跨存档隔离，184测试与浏览器完整旅程验证。下一步优先减少操作繁琐、提升玩家与居民的直接互动。

- **v0.55.0 附近居民快捷交互**：参考 [Desa Pulang](https://github.com/Gna68/Desa_pulang) 的靠近NPC交互提示和 [Greens](https://github.com/fernforge-arcade/greens) 的情境行动指引；原创距3格按近远排序及 E 快捷窗，保留真正的私人聊天、任务与服务端校验。187项测试，真实浏览器完成白曦交谈与送书主线。

- **v0.56.0 玩家参与真实需求**：参考 [Agora](https://github.com/nicolagheza/Agora) 的独立需求与生存动作，原创玩家餐食互助；D1 单事务双版本检查同步个人库存和公共饱腹，匿名共享事实与个人回忆隔离，无新币或请求；190项测试及自然仿真浏览器验证通过。

- **v0.57.0 面包坊自主餐食互助**：参考 [MineWorld](https://github.com/yuema137/MineWorld) 的实物供求与独立生活规则及 [Village Sim](https://github.com/AnelMusic/AI-Village-Simulation) 的饥饿和邻里互助。保留市场购买优先，以现有库存实现面包师自用及公益餐；14日饱腹为零的居民步数606→427，付费交易32、工作120、会话140不变；193项测试及浏览器自然事件验证通过。

- **v0.58.0 实际邮路职业**：参考 [Neighborly](https://github.com/ShiJbey/neighborly) 的职业生命周期、[FSM-CitySim](https://github.com/NicolasCalafiore/FSM-CitySim) 的作息约束。依据14天自然仿真发现邮差固定工位无法完成连续工作，改为实际两个不同日程邮路站点各30分钟，原工资不变，真实工作0→13次，饱腹为零42→1，196项测试及浏览器验证。

- **v0.59.0 咖啡馆顺路代运**：参考 [RTS Logistics](https://github.com/a913cb82/rts-logistics) 的实际仓储与在途库存、[Agora](https://github.com/nicolagheza/Agora) 的库存和需求约束。验证蓝团原有中午路线，不强制额外出行；保留实际面包坊、在途、咖啡馆库存的总量守恒。14天自然仿真原45笔面包坊交易不减，增加12笔咖啡馆交易；199测试及浏览器验证通过。

- **v0.60.0 居民需求与餐食导航**：参考 [The Usual](https://github.com/jkeywo/the-usual-godot) 的居民需求HUD及 [autonomous_world](https://github.com/gddickinson/autonomous_world) 的真实需求提示。原创状态筛选、最新合法路径到互动范围、明确分享，不将需求伪装成任务；201项测试及浏览器完整援助验证通过。下一步优先考虑玩家对社交需求的真实互动。

- **v0.61.0 旅人陪伴问候**：参考 [SimTale](https://github.com/cookieukw/SimTale) 的近距离互动/冷却和需要面板。原创当日共享一次、双向免费规则问候、实际社交恢复、原子共享与个人对话隔离；204项测试、自然场景浏览器验证。下一步考虑增强居民自主社交机会，而非让玩家成为维持世界运转的必要条件。

- **v0.62.0 真实擦肩问候**：参考 [Agora](https://github.com/nicolagheza/Agora) 的邻近社交和 [AI Town](https://github.com/a16z-infra/ai-town) 的连续移动。平行多组步末问候试验无增益，改用实际合法路径同微步相遇；14日社交为零1138→815，长会话、职业与经济指标不降。207项测试与自然浏览器事件验证通过。下一步聚焦仍长期独处的夜铃、汐舟，考虑不影响日程的相处机会。

- **v0.63.0 真实途中道别**：参考 [LLMville](https://github.com/dyang195/llmville) 的邻近会话和关系变化及 [AI Town](https://github.com/a16z-infra/ai-town) 的会话生命周期。拒绝会损失交易与长会话的延长停留方案，原创两位低社交居民在实际近距离的双向告别；14日社交为零815→645，职业、交易、用餐、会话不减。210项测试与真实浏览器通过。下一步回到玩家可见体验或新可玩生活内容，避免过度优化单个需求指标。

- **v0.64.0 历史事件地图定位**：参考 [Firelight](https://github.com/MoonlightByte/firelight/blob/main/docs/LIVE_STATE.md) 将实际日志与地图状态分离的思路，原创结构化事件位置解析、精度标注、蓝色地图路线与明确前往操作。拒绝用当前NPC位置或计划目的地推测历史；212项测试及真实浏览器视觉与完整步行验证通过。下一步优先增加玩家的独立新生活活动。

- **v0.65.0 天气昼夜鱼种**：参考 [Fishing-Game](https://github.com/apostoli-karpouzis/Fishing-Game) 的时段影响鱼类出没设计目标。原创确定性雨纹鲤/星夜鳗、抛竿时条件锁定，维持老鱼类与单位时间收益，独立鱼线/鱼获/图鉴；215项测试并真实浏览器完成跨天气钓鱼、交易、成就。下一步考虑利用新增鱼种扩展生活料理或收藏用途。

- **v0.66.0 月湾共享水族展柜**：参考 [NPC Village](https://github.com/LJAguil/Npc-Village) 的实物馆藏捐赠概念，原创匿名公共四鱼种水族槽、私人贡献收据、双版本事务和个人镇隔离。不设额外币奖励，创造鱼种收藏之外独立多人目标；218项测试及共享本地浏览器完整验证。下一步可考虑独立玩家料理与新的作物用途。

- **v0.67.0 暖湾鱼汤与居民援助**：参考 [Farmer’s Delight](https://github.com/vectorwing/farmersdelight/wiki/getting-started) 的跨原料料理机制。原创钓鱼+农田→咖啡馆料理→真实居民饱腹恢复，保留独立钱袋、居民市场与既有每日共享餐食限量；221项测试及完整自然浏览器验证。下一步优先探索其他玩家经济循环或长期可玩目标。

- **v0.68.0 四季风物册**：参考 [Stardew Valley 季节节庆](https://stardewvalleywiki.com/Festivals) 的日历活动与可选参与概念。原创每季后两日开放的四个特产登记点及地图彩旗，连接种植、钓鱼、烘焙、暖汤；永久个人纪念、实际扣库存、历史日期和地点、公共玩家隐私隔离。224项测试及实际浏览器种植→步行→登记→切换世界验证。下一步探索节庆中的真实NPC活动或玩家可见的新生活场景，避免把计划装饰当成真实居民参与。

- **v0.69.0 居民节庆见闻**：参考 [AI Town 架构](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 的引擎权威行为证据与 [ScheduleViewer](https://github.com/BinaryLip/ScheduleViewer) 的实际NPC位置呈现。原创不改道节庆驻留、全年四季真实记录、居民档案及问答证据。在28日自然仿真11次参与，职业交易、饥饿与社交指标保持；228项测试及浏览器实际完成、询问、保存验证。下一步可考虑以实际共同参与为依据的节庆聊天，或新居民可玩互动，让节庆更具生活感。

- **v0.70.0 真实节庆交流**：参考 [AI Town](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 的会话与记忆，以及 [Generative Agents 感知模块](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/perceive.py) 的邻近实际观察去重。原创在已经发生的规则会话后续/实际问候中加入双方真实参与证据，固定年度四槽（无额外社交调度），28日3组真实主题，保持全部原有活动计数。232项测试、浏览器自然秋实集市问候及持久档案验证。下一步优先增加新的玩家可交互生活场景或长期目标，而非仅扩写季节台词。

- **v0.71.0 可用家园储藏箱**：参考 [My Voxel Game](https://github.com/Abdullah-Qatan-AQ/my-voxel-game) 的交互家具理念，原创私人橡木储藏箱像素家具与40份库存存取，实际玩家位置、双容量、资源守恒及重复提交校验；图鉴不因转移重复计数，非空不能收回。235项测试及浏览器购买→放置→批量存放→刷新→取回完整验证。下一步考虑原料生产与家园实际功能衔接（例如厨房设备或陈列展示），优先增加真实玩法。

- **v0.72.0 小屋暖炉料理台**：参考 [Farmer’s Delight Cooking Pot](https://github.com/vectorwing/farmersdelight/wiki/Cooking-Pot) 的独立料理工作站。原创家园暖炉，实际购置和摆放后允许现有三款菜在家制作，资源守恒、服务端地点校验、精确日志地点；238项测试和浏览器实种、实钓、三道料理完整验证。下一步考虑家园长期建设或居民任务，而不是继续重复购买功能家具。

- **v0.73.0 砾石的暖心小屋**：参考 [Necesse QuestBoard](https://github.com/KidiXDev/Necesse-QuestBoard) 的实际物品与工艺委托。原创第三章家园故事，将已有两件功能家具与家中实际制作连接为一次性成就，永久证书、私密居民记忆及精确证据。241项测试与浏览器从接取、种植、家具摆放到认证完整验证。下一步优先新活动或具有实用性的任务导航、地图可玩场景，避免重复单一收集。

- **v0.74.0 多章节智能任务导航**：参考 [MCAQuests Wayfinder](https://github.com/otectus/MCAQuests/blob/main/docs/WAYFINDER_AND_MAPS.md) 统一地图、任务日志、当前目标的做法；原创按权威资源/故事阶段/天气计算下一步，合法交互范围与最短路、非空间等待提示，不重复BFS每帧计算。245项测试，两个完整浏览器剧情验证，包括池塘障碍边界修复。下一步优先新可玩地图或生产循环，而非继续改写现有任务。

- **v0.75.0 自然采集与工坊制作**：参考 [Minitest](https://github.com/danil275487/minitest) 的地面材料→工坊制作循环，原创两处每日个人可采集节点、材料入背包/图鉴/箱子、制作月湾拾光灯并摆放；地图像素和状态标签、合法路径及资源守恒。249项测试、真实隔离HTTP预览及面板渲染验证；交互浏览器不可用。下一步优先修复免费模拟自动节拍的暂时联网失败恢复，避免短暂中断造成NPC在刷新后仍不走动（保留主动暂停、绝不自动恢复付费AI规划）。

- **v0.76.0 免费生活断网恢复**：参考 [AI Town 的代际失效保护](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [MDN online 事件说明](https://developer.mozilla.org/en-US/docs/Web/API/Window/online_event)，不把浏览器联网提示当作可访问证明。主动暂停与短暂连接失败分离，指数有界退避，丢失响应后先读权威状态再推进，世界/可见性代际隔离及付费规划停机。255项测试，隔离浏览器实际503断点恢复、暂停刷新、v0.75采集制作放置视觉复验。下一步改善首次进入连接失败时的显式重试入口，或增加新可玩地图功能。

- **v0.77.0 进入及切换世界连接恢复**：参考 [MDN AbortSignal.timeout](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static) 的有界请求，沿用 [AI Town](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 的服务端权威状态与代际保护思路。原创独立加载卡、有效世界校验、3次有界自动重试并支持手动重试与切换，隐藏未确认旧存档、保留暂停及免费默认。262项测试与隔离浏览器503/401实测。下一步回到可玩内容：为工坊自然材料加入多种实际制作配方和具真实用途的家具，或扩展地图中的可互动场景，避免连续只做可靠性修复。

- **v0.78.0 月湾灯道共同建设**：参考 [AI Town](https://github.com/a16z-infra/ai-town) 的共享世界事务，以及 [Minitest](https://github.com/danil275487/minitest) 的从自然材料到实际建造循环，原创3个南岸永久拾光灯位、近距离真实捐建、个人家具所有权守恒、共享匿名进度、夜间蓝色光晕和真实事件定位。267项测试，隔离浏览器白天捐建与刷新、夜间独立访客视觉验证。下一步让居民在真实夜间到达已建灯道附近时留下可回忆的见闻；不要强制改道、伪造事件或消耗API。

- **v0.79.0 居民真实灯道见闻**：参考 [Generative Agents 感知模块](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/perceive.py) 的近距离观察去重和 [AI Town](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 的基于记忆对话。原创由引擎真实移动格/驻留位置感知，昼夜不同范围、6条独立保留证据、动态协作见闻入口和规则/模型检索。一年自然仿真5条记录且原有行为指标相同；270项测试，浏览器实地问答证据。下一步优先改善桌面地图与长居民面板并行体验（独立滚动、移动屏保持原布局），避免聊天时地图滚出屏幕。

- **v0.80.0 地图与生活面板并行**：参考 [MDN CSS overflow](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow) 与 [overscroll behavior](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Overscroll_behavior)，使用三个独立滚动区域和原比例地图适配、多栏/整页开关、动态折叠、当前标签滚动归位、地图内触控方向键。273项回归测试及1363×936真实浏览器聊天、切换、作业验证，小屏原自然滚动。下一步新增地图探索或居民真实可交互生活玩法。

- **v0.81.0 东境森林探索**：参考 [AI Town 地图分层与共享权威状态](https://github.com/a16z-infra/ai-town) 与 [Ethereal 生物群系](https://github.com/AntumLuanti/mod-ethereal) 的差异化环境设计，原创60×36地图、松语泉/风铃林地、第四桥、森林视角及真实印章/天气时段观察；保留旧内部地理及经典徽章。275项测试，浏览器实际走访两地、收录并刷新验证私人记录。下一步给森林增加可观察的居民生活活动（实际天气、路线和日程约束）或连接新的本地材料制作。

- **v0.82.0 东境居民真实出游和见闻**：参考 [AI Town Agent 活动与移动分离](https://github.com/a16z-infra/ai-town/blob/main/convex/aiTown/agentOperations.ts) 和 [Generative Agents 计划及执行](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/persona.py)，原创可选近距离建议、真实路线、职业及需求保护、天气日照限制、完整半小时见闻、长期证据记忆及地点档案。试验直接改动固有日程引发14项原回归失败，因此保留自主日程，采用受约束建议与对真实行程的被动观察；278项测试及浏览器实地交互通过。下一步连接森林采集、可制作的装饰或新生活内容。

- **v0.83.0 东境指定资源与家居制作**：参考 [Ethereal 生物群系资源](https://github.com/AntumLuanti/mod-ethereal) 和 [Luanti Minetest Game 物品/制作配方](https://github.com/luanti-org/minetest_game/blob/master/game_api.txt) 的区域资源及独立制作思路，原创风铃藤丝、每日个人采集、两配方工坊卡、林语风铃微动家具、收回与重新布置、14项图鉴和10项成就。281项测试，浏览器实际采集至制作布置及刷新。下一步丰富东境完整可玩支线或多人共同设施，保持私密材料与共享世界的边界。

- **v0.84.0 东境育种解锁**：参考 [QuestFramework 的条件和实际物品交付](https://github.com/purrplingcat/QuestFramework/blob/master/docs/content-pack-guide.md) 与 [Ethereal 的区域植物资源](https://github.com/AntumLuanti/mod-ethereal)，原创连接两项东境实际观察、藤丝消耗、居民回访证据及永久风铃花种植解锁；导航动态且支持等待状态，原经典徽章和经济不变。284项测试，隔离浏览器完成全部链条、回忆、种植4节拍、交易和刷新。下一步优先扩充多人互动（玩家间自愿合作、无跨户物品损失）或提升地图视觉层次。

- **v0.85.0 多人实时会合导航**：参考 [AI Town 权威路径执行](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)、[Colyseus 服务器权威多人同步](https://github.com/colyseus/colyseus)，复用现有位置轮询，共享合法半径查找，定位只预览且点击才实际前往，服务端取最新目标位置、过期与切换世界保护、地图绿线及独立任务路线。287项通过，双模拟旅人实际跨区定位和会合。下一步提升多人公共世界社交体验，例如附近公开表情、双方自愿共游或地图公共设施，不扩大隐私暴露或API消耗。

- **v0.86.0 多人即时地图表情**：参考 [Luanti Emote](https://github.com/minetest-mods/emote) 的玩家快捷动作与 [Colyseus 聊天广播示例](https://github.com/colyseus/colyseus-examples/blob/master/src/rooms/01-chat-room.ts) 的轻量共享互动，原创固定三种表情、6秒有效期、现有3秒原子限频、位置同步携带的公共轻量投影。不修改历史聊天、NPC状态和模型使用。289项测试与双隔离模拟旅人实际联调。下一步让青禾培育的风铃花进入礼物和真实记忆循环。

- **v0.87.0 风铃花赠礼及情感记忆**：参考 [Better Friendship](https://github.com/urbanyeti/stardew-better-friendship) 的库存礼物提示及 [Gift Taste Helper](https://github.com/catamari/GiftTasteHelper) 的居民偏好可见性，原创统一礼物元数据、库存和好感提示，实际消耗后才写入风铃花证据，青禾基于真实育种完成记录回应，规则检索不接受虚构聊天记忆。291项测试及实际隔离浏览器完整育种、赠礼、回忆、刷新验证。下一步改善居民互动导航或新建可玩个人探索活动。

- **v0.88.0 居民友谊来信**：参考 [Mail Framework Mod](https://github.com/Digus/StardewValleyMods/blob/master/MailFrameworkMod/ContentPackTemplate/mail.json) 的友谊条件与一次性来信，以及 [Heart Event Tracker](https://github.com/MRobbins3/HeartEventTracker) 的关系进度提示，原创三位居民专属来信、真实个人好感和实际特定赠礼双门槛、证据 ID、消息提醒、邮局阅读，赠礼事件分项有界保留来源，模型仅获得当前角色的寄信状态、不向其他玩家泄漏来信。292项测试及隔离浏览器完整烘焙送礼领信。下一轮可向居民友谊解锁实际共同活动延伸，或改善频繁操作时的个人任务导航。

- **v0.89.0 友谊小聚**：参考 [QuestFramework](https://github.com/purrplingcat/QuestFramework/blob/master/docs/content-pack-guide.md) 的状态/地点/事件条件与 [Event Repeater](https://github.com/MissCoriel/Event-Repeater) 的一次性事件及话题选择。原创读信、可通行近距离、职业完成、地点休闲及状态门槛，三种小聚各两话题，实际地点/日期/发言/个人好感保留；双版本提交验证，不打断共享 NPC 日程，293项测试及隔离浏览器真实小聚与刷新。下一轮可考虑探索拓展或地图任务提示优化。

- **v0.90.0 友谊机会导航**：参考 [NPC Map Locations](https://github.com/bouhm/stardew-valley-mods/blob/main/NPCMapLocations/docs/README.md) 的真实居民位置提示与 [Schedule Viewer](https://github.com/BinaryLip/ScheduleViewer) 的当前状态可见性，原创地图顶部紧凑机会卡、明确等待原因、实时合法步行距离、服务端双版本验证及手动前往；查看不移动，不干扰原任务及居民日程。294项测试、隔离浏览器从等待→实际空闲→主动前往→完成和隐藏。下一轮优先考虑地图探索及生活系统深度，而非重复增加相同类型的界面。

- **v0.91.0 季节性东境香草与清茶**：参考 [Ethereal](https://github.com/AntumLuanti/mod-ethereal) 的区域植物与原料配方，以及 [Professions](https://github.com/daleao/sdv/blob/main/Professions/README.md) 的采集物可见性，原创春夏晴/多云白天松泉薄荷、每角色每日一次、雨雪/夜间/秋冬状态、共享日历版本原子保护；松泉清茶用薄荷与星莓，白曦和汐舟偏好，图鉴17种与11项成就，存储兼容。296项测试，隔离浏览器采集、烘焙之外的茶饮制作赠礼、真实雨天限制。下一轮继续扩充季节性玩法或地图互动。

- **v0.92.0 月影镇志**：参考 [DF Storyteller](https://github.com/Been012/df-storyteller) 的实际世界事件到可阅历史、[LegendsViewer-Next](https://github.com/maf6420/LegendsViewer-Next) 的事件与地点关联。原创图书馆三页灯道镇志，严格以实际居民见闻和保留源事件证据为准，逐灯位白天/夜间最早记录，署名观察者、近距离阅览、历史坐标定位、日志轮转可重建；公共世界共享而个人隔离，无私聊或旅人身份、无伪造馆员经历。297项测试及隔离浏览器真实捐建→居民昼夜见闻→图书馆阅览、旧日志定位与刷新。下一轮可增加真实公共职业或节庆纪事，或探索其他生活玩法。

- **v0.93.0 自主经济纪事**：参考 [OpenTTD CargoPacket](https://github.com/OpenTTD/OpenTTD/blob/master/src/cargopacket.h) 的实物装载/运输/卸载链与 [DF Storyteller](https://github.com/Been012/df-storyteller) 的真实历史时间线，原创「一份面包的旅程」依照已有 NPC 代售面包真实送达和成交证据生成；最近3条世界级独立档案、旧档保守恢复、支付和饱腹真实数据、地标定位。299项测试及隔离浏览器原有NPC日程自然产生记录，日志轮转及刷新保持。下一轮增强玩家实际生活玩法或地图表现。

- **v0.94.0 四向原创像素步态**：参考 [Phaser RPG 四向 Player](https://github.com/remarkablegames/phaser-rpg/blob/master/src/sprites/Player.ts) 的独立动画朝向与 [Phaser AnimationState](https://github.com/phaserjs/phaser/blob/master/skills/animations/SKILL.md) 的每角色动画状态，原创基于实际插值位移的四向步态、停止保持朝向、减少动态效果、实时脚下深度排序；不导入外部素材。302项离线测试及实际浏览器四向连续移动、停步、居民日程走动与抵达验证。下一轮可考虑季节性采集或更丰富的地图可见生活场景。

- **v0.95.0 地图真实对话气泡**：参考 [AI Town](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 的权威会话状态和独立 UI，及 [Godot Dialogue Manager 示例气泡](https://github.com/nathanhoad/example_dialogue_balloons) 的轻量可读展示。原创单条最新发言、实际双方位置和同屏门槛、清晰 HTML 中文、智能避让及全图/结束隐藏；无玩家私聊、虚假会面或模型新增调用。304项测试及真实相遇→气泡→全图隐藏/恢复→结束实测。下一轮继续丰富生活玩法或探索区。

- **v0.96.0 雨日采集与暖汤**：参考 [Ethereal](https://github.com/AntumLuanti/mod-ethereal) 的湿润环境采集物与汤类制作、[FarmTypeManager](https://github.com/Esca-MMC/FarmTypeManager) 的条件采集点机制。原创虚构雨露菇仅春秋雨天白天可采，公共双版本校验、独立个人采集记录；结合真实农田萝卜和咖啡馆/暖炉制作，实际饱腹+55、与原餐食共用每日援助上限。306项测试及真实雨天采集、熬汤、饥饿居民援助和图鉴浏览器验证。下一轮可考虑探索型任务、生活生产或世界公共设施。

- **v0.97.0 月影阅读护照**：参考 [Luanti Tasks](https://github.com/AntumLuanti/mod-tasks) 的个人任务记录、[FelixDev StardewMods](https://github.com/Pathoschild/Mods.FelixDev) 的书籍阅读机制，原创三本小镇小书及实地借阅/阅读/归还三阶段，保留事件证据、只在合法地标近旁操作，个人护照与公共镇志分离，无额外费用或模型。308项测试及实际浏览器三册完整路线、清晰书摘和刷新验证。下一轮可增强居民生活目标/社交计划或探索引导。

- **v0.98.0 居民今日实况**：参考 [AI Town](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 的权威状态与历史回放，以及 [Generative Agents](https://github.com/joonspk-research/generative_agents) 的模拟时序观察。原创按当前居民结构化真实事件展示当日最多12项活动，显式分开当前在途/休整/会话和已完成事件，支持历史定位和当前观察、午夜换日；拒绝私人事件、未执行计划和任意文本推断。310项测试及自然日程实测，无额外模型消耗。下一轮优先加强真实NPC主动选择、实际记忆或生活行为。

- **v0.99.0 当日真实记忆回顾**：参考 [Generative Agents 检索模块](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/retrieve.py) 的相关性及时效性与 [AI Town 架构](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 的角色特定会话记忆。新增严格游戏日和事件类型门控，实际抵达、职业、休闲、居民会话等本人证据，最多3条并提供可核实ID，无记录坦白；模型只获得限定日期的结构化候选，不增加调用。313项测试含模拟供应商双模式载荷、真实规则浏览器在途/抵达/交流及跨日验证。下一轮可加强 NPC 自主生活规划的实际理由、真实行为或模型评估。

- **v0.100.0 居民旅程真实来源**：参考 [AI Town 架构](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 的输入意图与独立引擎，以及 [Generative Agents](https://arxiv.org/abs/2304.03442) 的规划和实际生活区分。权威路线保存有效意图来源，跨节拍及模型/规则切换不被重新标记，真实休整改道、可验证旧档未知、回到出发地也确实记录抵达；居民实况和日志显示，不增加模型调用。317项测试及实际浏览器验证。下一轮优先增强实际居民职业与生活互助行为。

- **v0.101.0 饥饿居民自主提前简餐**：参考 [Agora](https://github.com/nicolagheza/Agora) 的需求驱动用餐与 [Needs-based AI](https://github.com/Portponky/ponky-needs-ai) 的数值需求/可用行动分离，原创保守短途规则，仅严重饥饿、自由时段且存在当天未用简餐时触发，不增加餐食额度。固定28日基线饥饿样本3890→3850，职业、交易、会话及节庆数量保持。319项测试及自然规则浏览器真实用餐和恢复原日程。下一轮可加强实际生活生产与需求互动。

- **v0.102.0 星光志愿邮差**：参考 [Village Quests](https://github.com/fatlard1993/village-quests) 的实际交付任务及 [Luanti Mail](https://github.com/mt-mods/mail) 的分角色信件存档，原创固定游戏密封信件，实际移动收件居民、停下才能交付，三封一次性凭证和个人记忆、双版本原子保存。321项测试与三封真实浏览器全流程、刷新及回忆引用通过，真实API0次。下一轮可继续扩展实际居民职业服务或更具互动的生活玩法。

- **v0.103.0 社区原料援助进入实际居民供货链**：参考 [Unknown Horizons](https://github.com/unknown-horizons/unknown-horizons) 的资源生产/库存核算，以及 [town-zero](https://github.com/caasi/town-zero) 的玩家与居民生产设施互动。原料不足才接收实际个人星莓2份，一日全镇最多一批且未消耗前不收新批；蜜芽正常实际工作消耗后产出2份居民面包，援助→烘焙事件链接、账本守恒、私有凭证/公共匿名分离。323项测试、真实浏览器农业到居民烘焙链及刷新验证，真实API0次。下一轮可进一步改善可互动的职业或共同生活，而非单纯增加菜单。

- **v0.104.0 AI 职业连续性保护**：参考 [AI Town](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 的意图输入与权威状态执行分离，以及 [Generative Agents](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/persona.py) 的规划执行循环。保留已经真实完成前半小时且仍在正确工作时段的职业，仅保护剩余30分钟，随后恢复原有效AI计划；不跨日、不强制额外职业，不打断已有会话及紧急需要。325项测试与隔离本地模拟模型浏览器实际完成职业和继续原路径，0真实API。模型行为质量仍需真实供应商验证，不宣称实测生成质量。

- **v0.105.0 AI闲聊连续性和实际移动状态**：参考 [AI Town 架构](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 的会话内移动约束、[Needs-based utility AI](https://github.com/Portponky/ponky-needs-ai) 的需求与行动分离。仅双方实地闲暇且原会话未到期时暂缓可选AI离开意图，最多2节拍，结束后继续原计划；兼容旧 walk 意图并在真实抵达后归为散步。327项测试及本地模拟模型浏览器真实会话收尾和抵达验证，0真实API。

- **v0.106.0 居民身边快捷互动**：参考 [Gift Taste Helper](https://github.com/catamari/GiftTasteHelper) 的角色礼物偏好信息及 [NPC Map Locations](https://github.com/bouhm/stardew-valley-mods/tree/main/NPCMapLocations) 的真实位置交互便利性。原创单一地图互动窗接取/交付今日委托、递交当前密封信、按实际库存和偏好赠礼；使用已有权威服务端校验，不重复发奖、无额外模型开销。328项测试，真实浏览器赠礼、种植交付及志愿邮差流程验证。下一轮优先新的生活循环或NPC自主互动。

- **v0.107.0 双田种植与永久扩建**：参考 [farm-idle-unity](https://github.com/funkMonkey4223/farm-idle-unity) 的独立地块与金币开垦、[Luanti crops](https://github.com/minetest-mods/crops) 的多作物生长阶段，原创2块个人田地、12星币一次开垦、独立真实计时/拾取、保留旧crop字段和新增私有crop2。330项测试与实际浏览器双作物错峰成熟、真实收获和刷新验证。下一轮可连接生产、居民实际职业与社区需求，避免过快扩大经济规模。

- **v0.108.0 云朵咖啡馆爱心餐架**：参考 [Needs-based-AI](https://github.com/MaaikeHeyerick/Needs-Based-AI) 的需求驱动环境资源消费和 [Unknown Horizons](https://github.com/unknown-horizons/unknown-horizons) 的实体供应核算。原创单份匿名社区餐架，实际存入且有饥饿居民停下才消耗，和面对面援助共用日限、独立于付费代售、账本新输入项与双版本原子一致性、真实用餐证据。332项测试及自然浏览器跨日实际取用通过，0真实API。下一轮优先真实居民互动/可观察反馈，保持资源守恒。

- **v0.109.0 实时小地图与自由视野**：参考 [ACSIM](https://github.com/ahakkar/ACSIM) 的点击缩略图移动镜头和视野矩形、[MiniMap Godot](https://github.com/Fusion-Developer-OG/MiniMap-1.0) 的实时缩略图理念。原创同一季节像素底图、实际角色可见点、白框、四档自由镜头、键盘焦点安全与世界边界，不影响权威寻路或NPC行动。333项测试及实际浏览器点击、放大、平移、普通移动复验，0真实API。下一轮优先更完整的NPC行为可观察性或新的生活玩法。

- **v0.110.0 实际居民职业像素动作**：参考 [AI Town](https://github.com/a16z-infra/ai-town) 角色动画与模拟状态分离，[Godot demo projects](https://github.com/godotengine/godot-demo-projects) 的角色动画演示理念。原创10类角色工作道具和市场/阅读表现，实际工位、实际视觉抵达与会话/休整门控，两帧动作和减少动态适配，观察标签显示具体工作。334项测试及浏览器工作起始、真实完成、离岗和不同职业图样验证。下一轮优先可实际执行的NPC行为或玩家生活交互。

- **v0.111.0 多人旅人互助篮**：参考 [simple_protection](https://github.com/SmallJoker/simple_protection) 的共享箱交换机制与 [Valheim DvergerAutomation](https://github.com/MidnightsFX/Valheim_DvergerAutomation) 的多人单一库存协调，原创星灯广场3种实际物品、6份有限库存、每日每人存取各一次、双存档原子转移，匿名世界事件独立于个人凭证，地图与协作栏同步。336项测试及隔离本地双模拟身份实际赠与/领取通过，0真实API。后续可扩展社区协作及NPC真实社会行为，不添加可复制物品或交易套利。

- **v0.112.0 居民真实今日工作分享**：参考 [AI Town 的会话记忆](https://github.com/a16z-infra/ai-town/blob/main/convex/aiTown/agentOperations.ts) 与 [Generative Agents 的相关事件检索](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/retrieve.py)，原创已完成职业事件驱动的自然闲聊续句、按对每日一次、直接证据快照与共同记忆，保护既有天气、节庆、邀约、模型对话和权威行为。338项测试；28日82条真实分享，原职业/贸易/会话等指标不变，实际浏览器自然会话及刷新通过。下一轮可考虑真实生活资源或社区职业协作，不添加无证据的行动。

- **v0.113.0 月湾香草鱼煲**：参考 [Ethereal 鱼类与烹饪](https://github.com/AntumLuanti/mod-ethereal) 和 [Luanti food](https://github.com/rubenwardy/food) 的跨来源原料配方。原创鲈鱼与东境时令薄荷的料理，连接地图探索、真实捕捞、厨房、饥饿居民援助及长期记忆，复用共享每日限额与存档原子机制、20项图鉴及13项成就。340项测试与隔离浏览器实际全流程通过，0真实API。下一轮优先让居民生活与玩家的供货协作具备新的可观察机制，或者优化大地图导航与探索的必要痛点。

- **v0.114.0 社区料理餐架**：参考 [Variety Matters Stockpile](https://github.com/emipa606/VarietyMattersStockpile) 的有限库存补充及 [LWM Deep Storage](https://github.com/lilwhitemouse/RimWorld-LWM.DeepStorage) 的独立餐食储位理念，原创从玩家真实料理制作到居民自主取餐的资金/库存隔离链路，单份兼容旧面包，同日限额、熟食与面包账本独立、跨日实际消费和私人匿名凭证。342项测试、自然浏览器实际制作→存放→自主取用→刷新。下一轮优先非料理玩法：NPC自主社会生活、探索新互动或任务逻辑，而非连续增加餐食。

- **v0.115.0 星灯职业见闻册**：参考 [Schedule Viewer](https://github.com/BinaryLip/ScheduleViewer) 的工作时段与所在地点可见性、[NPC Map Locations](https://github.com/bouhm/stardew-valley-mods/blob/main/NPCMapLocations/docs/README.md) 的实际位置交互。原创十位居民实地职业观察收集，当前真实工位、合法3格、观察时刻职业进度、单次私人记录，不伪称工作完成或改变NPC。345项测试，首日全部十位可观察，实际浏览器三处工位、到达按钮刷新、存档验证。下一轮优先新的自主社会行为、多人协作或探索玩法，避免重复收集列表。

- **v0.116.0 居民重逢与共同回忆**：参考 [AI Town 会话检索](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Generative Agents 关联记忆](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/associative_memory.py)，原创双方一致的已完成四句公共会话证据、7日范围、按对间隔2日及单调来源去重，不递归回忆，不泄露私人聊天；有界长期记忆保存实际地点与话题。347项测试，28日8次原日志已轮转的回忆、原模拟指标不变，浏览器自然重逢与原始证据回读通过。下一轮优先扩展多人共同活动、地图探索或新 NPC 实际自主行为，不再重复增加类似对话模板。

- **v0.117.0 双人同行观景**：参考 [Colyseus 权威同步](https://github.com/colyseus/colyseus) 和 [实时多人示例](https://github.com/colyseus/realtime-tanks-demo) 对在线角色状态与服务端确认的分离，原创每日轮换景点、60秒双方自愿确认、合法近距与在线检查，原子校验共享世界及两位旅人的最新位置版本、匿名活动凭证，互助篮和点灯之外的真实同时在线合作。349项测试、隔离双模拟身份浏览器实测。下一轮优先丰富实际 NPC 自主行为或地图不同场景的视觉可玩性。

- **v0.118.0 小镇晨昏与街灯**：参考 [Godot isometric demo](https://github.com/godotengine/godot-demo-projects/tree/master/2d/isometric) 的独立环境光源和 [Seaside](https://github.com/clau555/seaside) 的昼夜像素氛围设计，原创权威游戏钟四时段、固定街灯和窗户光晕、缓存视觉层与原有共建灯光分离。不改变地形、职业、昼夜玩法及NPC。351项测试及真实浏览器昼夜、跨日雨晨与夜间连续移动验证通过。下一轮优先实际居民生活活动或多人协作，不连续只做视觉。

- **v0.119.0 居民本地短途休闲建议**：参考 [AI Town 活动意图与步行](https://github.com/a16z-infra/ai-town/blob/main/convex/aiTown/agentOperations.ts) 与 [Schedule Viewer](https://github.com/BinaryLip/ScheduleViewer) 的实际日程窗口。原创复用同一日程和既有休闲引擎，合法3格建议、最多10格路程、需求/天气/职业保护、共享日限和真正停留证据。353项测试和浏览器真实建议、步行、完成、回忆与刷新。下一轮优先不同类型的可玩内容或居民自主经济/邻里行为，不重复建议入口。

- **v0.120.0 每日料理订单**：参考 [Esca's Modding Plugins 自定义订单板](https://github.com/Esca-MMC/EscasModdingPlugins) 与 [DailySpecialOrders](https://github.com/shekurika/DailySpecialOrders) 的可重复订单刷新，原创三种固定菜单、实际成品交付、私人游戏星币结算与近7笔凭证，双版本原子保护，居民账目不变。355项测试及浏览器种植→购买→制作→步行交付→刷新→实际午夜轮换。下一轮优先居民自主生活反馈或区域探索互动，不连续扩写订单配方。

- **v0.121.0 居民基础日程查询**：参考 [Schedule Viewer](https://github.com/BinaryLip/ScheduleViewer) 的当前/下一时段及 [NPC Map Locations](https://github.com/bouhm/stardew-valley-mods/blob/main/NPCMapLocations/docs/README.md) 的实际定位。原创全镇今日/明日时段表、规则/天气共享函数、计划与实况分离、点击地点和真实观察，既有自主模拟行为不变。357项测试，浏览器今日、明日雨天、地点详情、真实镜头及推进验证。下一轮优先实际可玩活动或丰富公共区域，避免连续只增加查询面板。

- **v0.122.0 公共星莓花圃**：参考 [Luanti Crops](https://github.com/minetest-mods/crops) 的浇水与生长阶段，以及 [Stardew MultiFarm](https://github.com/Kn0a1ex/stardew-multifarm) 的公共与私人农田分离。原创4星币播种、不同旅人浇水、实际90分钟、进入公共互助篮的2份星莓、等待容量及可退未浇水种子；世界/个人双版本原子保护，匿名事件及私密凭证。359项测试，双模拟浏览器真实种植浇水收获领取与刷新。下一轮优先居民看见或利用真实公共生活事实（不泄露旅人身份），或者东境探索新玩法。

- **v0.123.0 公共花圃亲眼见闻**：参考 [Generative Agents 感知模块](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/perceive.py) 的附近实际观察及去重，以及 [AI Town](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 的记忆检索。原创准确阶段/真实脚步/采收时刻、私密身份隔离、独立有界见闻及两世界模型上下文保护。362项测试及双模拟浏览器实际播种→自然目击→浇水→自然目击→查询与刷新。下一轮优先新区域探索、原有任务体验或可见NPC生活行为，不连续堆叠见闻模板。

- **v0.124.0 星轨寻谜**：参考 [Minetest Quest Chest](https://github.com/yquemener/quest_chest) 的每人独立一次性探险奖励与 [ZenonSeth Treasure Chest](https://github.com/ZenonSeth/treasure_chest) 的挑战完成机制，原创三段地标谜语、实际近距调查、最终符文排序和私人永久证书12星币奖励，错误答案无状态变化。364项测试，浏览器实际跨区探索、错误拒绝、解码及刷新。下一轮优先实际新的居民生活行为或新区域用途，避免重复寻谜。

- **v0.125.0 青禾果园真实直售**：参考 [Exchange Shop](https://github.com/SmallJoker/exchange_shop) 的实际库存和资金交换，以及 [Merchant](https://github.com/Mushymato/Merchant) 的有限商店供给。原创真实驻留、工作完成及2份原料保护、4币双向转移、每世界每日限量与原子结算，居民账本外来收入、实际记忆和匿名/私人事件分离。366项测试；实际浏览器购买、问答、后续面包坊供货与刷新全流程。下一轮优先不同型的生活反馈或可玩互动，而非继续增加相同商店。

- **v0.126.0 五类生活导航**：参考 [Luanti sfinv 注册页面与导航](https://github.com/luanti-org/minetest_game/blob/master/game_api.txt) 及 [FLARE 分类游戏菜单](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference)，原创覆盖22种实际玩法的五分类、自动换行、分类内最近子页及共同快捷路径、键盘可达与选中语义。368项测试及实际浏览器5类切换、跨类入口、个人存档连续移动验证。下一轮优先真实可玩居民生活/区域互动，而非不断增加菜单。

- **v0.127.0 星莓鱼饵**：参考 [MinetestForFun Fishing](https://github.com/MinetestForFun/fishing) 的实物鱼饵及 [Ethereal](https://github.com/minetest-mirrors/ethereal) 的缩短等待机制，原创真实资源投入和固定提前一节拍、已有鱼种条件/售价不变，取消不返还、普通鱼线兼容、两世界私人原子保存。371项测试，隔离浏览器真实农田→码头→钓鱼、取消与普通等待刷新验证。下一轮优先居民生活/探索，不连续增加相似配方。

- **v0.128.0 自主寻找爱心餐**：参考 [Agora](https://github.com/nicolagheza/Agora) 的需求与真实库存决策及 [AI Town 权威移动](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创15格内合法步行、空闲窗口与职业/会话/休整保护、途中逐步复验与取消、实际食物与独立到达证据。373项测试，无捐赠28日指标完全相同，隔离浏览器自然世界快照实际捐赠→蓝团出行→用餐→刷新。下一步考虑不同居民活动或地图区域互动，避免连续增加同类餐食。

- **v0.129.0 居民星灯连线小游戏**：参考 [Tic-Tac-Toe 规则和战术对手](https://github.com/celaldrg/tic-tac-toe) 与 [不同难度和独立游戏状态](https://github.com/jonslui/tictactoe_js)，独立原创星月视觉、实际在场限制、规则对手战术、服务端原子棋盘与私人记忆。376项测试及浏览器完整对弈、途中刷新、结果回忆与持久化。下一轮优先可探索区域或自主居民生活事件，而非连续加入同类小游戏。

- **v0.130.0 雨雪动态装扮**：参考 [Stardew Outfit Manager](https://github.com/liminalwarmth/StardewOutfitManager) 的服饰与角色状态分离及 [Cozy clothing](https://github.com/CompSciLauren/stardew-valley-cozy-clothing-mod) 的环境感知换装，原创像素伞、围巾、水花，按真实天气/实际步态/户外状态渲染，保持职业道具与标签。378项测试，实际绑定雨天→多云和雪天浏览器视觉、连续移动验证。下一轮优先真实区域玩法或NPC生活行为。

- **v0.131.0 南境潮岸扩建**：参考 [AI Town 的地图和图层配置](https://github.com/a16z-infra/ai-town/blob/main/README.md) 与 [权威地图路径](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创60×42地形、灯塔和芦苇滩、两枚旅行印章、潮岸暮色、旧坐标/徽章兼容及等比例小地图。380项测试、28日NPC统计完全一致及浏览器走访/暮色/刷新验证。下一轮考虑南境实际居民活动或其他区域玩法，不连续扩张空地图。

- **v0.132.0 南境潮汐与拾贝**：参考 [Shells Collection](https://github.com/itsbenter/ShellsCollection) 的海滩拾贝与居民礼物，以及 [Bountiful Valley](https://github.com/Yagisan/Stardew_Valley) 的自然物品按时间与地点出现的理念。原创交替潮汐预报、真实近距采集、独立私人库存与赠礼记忆、像素贝壳和水线，不改变碰撞或居民日程。 382项测试、28日NPC统计不变及隔离浏览器完整采集、涨潮、赠礼与持久化验收通过。下一轮优先新的居民自主行为或多人互动。

- **v0.133.0 旅人实地相遇问候**：参考 [AI Town 的权威移动与交流](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创真实可通行距离边界、生活状态保护、每人每日有限私人问候、角色台词及有依据的聊天记忆；无奖励和自动模型调用。384项测试、28日NPC指标一致，实际浏览器接近、重复、刷新及键盘移动通过。下一轮可考虑居民自然生活或多人协作。

- **v0.134.0 潮岸贝壳画共建**：参考 [Stardew Valley Makeshift Multiplayer](https://github.com/spacechase0/StardewValleyMP) 的共同社区建设理念，原创两位不同旅人的实际拾贝、近距实物贡献、原子私人库存和公共画板、匿名日志、永久像素纪念。386项测试，28日NPC指标不变及隔离双模拟身份实际拾取、共建、同步和刷新验证。下一轮优先NPC自主活动或丰富其他玩家生活玩法。

- **v0.135.0 公共共建影响夜铃日程**：参考 [AI Town 的权威移动、角色活动与记忆](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创共建事实触发的低频晴日南境散步、实际连续休闲证据及居民个性化记忆。388项测试，无共建28日指标完全一致；有共建4次实际访问、职业264次不变，实际浏览器步行、停留、回忆、刷新通过。下一轮优先另一类真实NPC生活或地图玩法。

- **v0.136.0 个人旅行书签**：参考 [SkysMapExposer](https://github.com/SkyStormer1/SkysMapExposer) 的地图标记与个人地标收藏理念，原创真实当前位置、最多4处可命名书签、合法路径长度、地图标记及个人/公共世界私有存档。390项测试、28日NPC指标一致、实际浏览器跨区收藏与58格返回、刷新、移除和隔离验证。下一轮优先新生活互动或有用的NPC行为。

- **v0.137.0 蓝团的一碗暖汤**：参考 [QuestFramework](https://github.com/purrplingcat/QuestFramework/blob/master/docs/content-pack-guide.md) 的角色委托与独立阶段理念，原创接取后真实料理、饥饿居民实际援助、证据化故事完成与一次性星币/好感奖励，使用既有农田、钓鱼和需求系统，私有凭证与共享需求原子结算。392项测试、28日NPC指标一致，实际浏览器从播种捕鱼到真实援助、返回和记忆刷新全流程验证。下一轮优先其他类型NPC自主行为或可玩生活互动。

- **v0.138.0 AI计划与执行透明化**：参考 [AI Town 的异步Agent与权威游戏循环](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创同一批次原始意图、最后实际节拍指令与位置三层独立解释、保护原因、过期待执行语义，不改行为或付费频率。394项测试及隔离模拟提供方浏览器职业保护→缓存模型执行、规则补全、刷新验证。下一轮优先真实生活或新的可玩活动。

- **v0.139.0 月潮花瓶**：参考 [Minetest Vanilla Decor](https://github.com/StepDevelop/Minetest_Vanilla_Decor) 生活装饰理念，原创种植花卉和真实退潮拾贝原料组合、小屋私人家具与自制像素图案。396项测试；实际浏览器拾贝、播种、成熟、制作、布置及刷新验证。下一轮优先丰富居民生活或多旅人协作。

- **v0.140.0 居民生活目标分享**：参考 [AI Town 记忆和会话](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创规则会话中对真实完成的三日目标进行一次性分享与祝贺，过滤未完成、错配及私有证据。398项测试，28日增加4次目标分享（工作话题82→78，回忆相遇8不变，其余事件总量一致），浏览器自然回放、档案证据、刷新验证。下一轮优先更有趣的多人玩法或生活活动。

- **v0.141.0 多人同行纪念册**：参考 [AI Town 共享权威状态与事务](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创最近28次真实完成的双人同行归档、三个景点印章及仅本人可见的时间/地点/事件凭证，跨日、旧记录保守恢复、匿名安全及同步展开保持。401项测试、双模拟身份浏览器跨日两处实地完成及刷新验证。下一轮优先实际生活或地图可见行为。

- **v0.142.0 萤火夜舞**：参考 [Minetest Game](https://github.com/luanti-org/minetest_game) 的自然环境微光理念，原创花园动态像素光点、同步季节/天气/时段的真实观察校验、原有8项完成状态及故事兼容。403项测试，28日NPC指标完全一致，浏览器黄昏→夜间萤火→22点消失及观察存档验证。下一轮优先纠正AI计划结果提示，区分实际接受的居民意图和提供方请求用量。

- **v0.143.0 AI规划回执透明化**：参考 [AI Town 异步模型操作与游戏引擎分离](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创实际通过校验的居民意图数量、规则补全、辅助建议/锁定委托、执行状态与提供方用量分开展示，保持调用次数和生命周期不变。406项测试及模拟浏览器0/10、1/10、仅委托有效、免费继续和切换隔离验收。下一轮优先真实生活玩法。

- **v0.144.0 汐舟潮音来信与小聚**：参考 [Mail Framework Mod](https://github.com/Digus/StardewValleyMods/blob/master/MailFrameworkMod/ContentPackTemplate/mail.json) 的好感条件与一次性邮件机制，原创真实潮音贝赠礼/独立证据保留、第8封来信、实际空闲小聚及特定角色回忆。408项测试，实际浏览器拾贝、赠礼达22、读信、13:30银杏公园小聚+5、回忆刷新。下一轮可扩充生活行为而非连续来信。

- **v0.145.0 夏萤鱼与水族展柜扩展**：参考 [Ethereal](https://github.com/AntumLuanti/mod-ethereal) 的差异化鱼种生态和 [Lookup Anything](https://github.com/Pathoschild/StardewMods/blob/develop/LookupAnything/DataParser.cs) 的鱼种季节/时间条件，原创夏季晴或多云19:00–22:00前限定鱼种、60分钟可收竿、8星币/条、金绿展鱼、五种展柜和22项生活收藏；合法钓点导航、旧捐赠证据保留。409项测试，实际浏览器捕捞捐赠及刷新通过，真实API0次。

- **v0.146.0 居民水族展柜亲眼见闻**：参考 [Generative Agents 的感知模块](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/perceive.py) 和 [AI Town](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 的真实近邻事件观察与记忆，原创鱼种真实入驻、停留半小时、匿名公共事件证据、独立5条记忆保留、档案/展柜与规则回忆；不改居民日程与预算。411项测试，浏览器真实玩家捐赠后汐舟自然工作见闻验证。

- **v0.147.0 居民分享实际水族见闻**：参考 [AI Town 会话记忆](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创既有近邻会话中从近7天真实水族见闻选择新话题，个人每鱼一次，只有双方实际发言并归档后写入状态，不替换AI/天气/邀请语境或改变行程，听闻与亲见严格区分；412项测试及实际浏览器自然三日推进，API0次。

- **v0.148.0 夏夜钓鱼小旅行**：参考 [Ethereal](https://github.com/AntumLuanti/mod-ethereal) 地域钓鱼玩法，原创鱼线等待与真实萤火场景联动、合法路径与直接观察、已收录及截止时段检查；无新资源/奖励及API。发布校验编译嵌入的浏览器脚本，隔离坏版本验证拒绝；413项测试，浏览器实地往返、跨22点收竿与刷新验证。

- **v0.149.0 个人农田浇水**：参考 [Luanti Farming](https://github.com/luanti-org/minetest_game/wiki/Farming) 的湿润土壤与作物生长机制，原创可选免费浇水、每茬一次提前30分钟成熟、真实合法位置、两块田及玩家存档独立，湿润地图效果；415项测试、浏览器独立播种/浇水/刷新/提前收获验证，API0次。

- **v0.150.0 地图名字牌交互**：参考 [AI Town 地图与人物交互](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [W3C 键盘可访问性](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/)，原创真实当前世界居民名字牌直达档案、键盘操作、在线旅人会合预览及旧点击寻路独立；416项测试、双模拟身份实际浏览器和切换隔离通过，API0次。

- **v0.151.0 蓝团夏夜自主散步**：参考 [Generative Agents 日程与记忆](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/scratch.py)，原创真实公共花圃采收或独立个人自然见闻启发每年夏季首日的夜游；实际连续休闲才形成独立见闻，保留原未解锁世界的日程及指标。419项测试及浏览器自然回放、回忆和刷新验证；真实API0次。

- **v0.152.0 雨湾鲜鱼汤**：参考 [Ethereal](https://github.com/AntumLuanti/mod-ethereal) 的鱼获与炖煮食物机制和 [Luanti 炉具](https://github.com/luanti-org/minetest_game/wiki/Furnace)，原创雨纹鲤与雨露菇双生态原料料理，实际附近分享或匿名餐架自主用餐、23项图鉴；保持每日限制、账本、原日程。421项测试，雨天采钓→制作→蓝团自主取食及刷新验收，真实API0次。

- **v0.153.0 爱心餐架暖食记忆**：参考 [AI Town 的会话记忆检索](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Generative Agents](https://github.com/joonspk-research/generative_agents) 的实际经历和后续交流机制，原创真实匿名用餐证据独立保留、自然会话一次分享、听者与亲历者区分、规则回忆和档案；423项测试与自然回放浏览器真实相遇及刷新，API0次。

- **v0.154.0 暖汤故事自主取食路线**：参考 [QuestFramework](https://github.com/purrplingcat/QuestFramework/blob/master/docs/content-pack-guide.md) 的实际任务触发与 [AI Town](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 的共享权威事务，原创本人真实制作与餐架存放原子凭证、匿名实际用餐证据、待取用/完成状态和直接路线并存；426项测试、浏览器自然取用与奖励刷新验收，真实API0次。

- **v0.155.0 星灯雪夜**：参考 [Climate API](https://github.com/t-affeldt/climate_api) 的地方性气候与视觉效果设计，原创冬季雪天初夜广场常驻街灯雪帽/暖金雪点/地面灯影，第10项个人自然观察、新增可用观察直达步行按钮、原9项里程碑保留、明信片导航识别。428项测试，真实浏览器19:00到场收录、22:00自然结束与刷新通过，真实API0次。

- **v0.156.0 多人鱼获互助**：参考 [Colyseus](https://github.com/colyseus/colyseus) 权威同步和共享状态，原创在原有原子物资互助中增加5种鱼获，总16份容量，保持每日跨物资限制、匿名收据和存档隔离，连接料理/水族展柜而不伪造钓鱼证据。430项测试，双模拟身份实际浏览器亲钓→存入→另一旅人领取→捐赠→刷新验证，API0次。

- **v0.157.0 星灯镇报**：参考 [Generative Agents](https://github.com/joonspk-research/generative_agents) 的经历与反思及 [AI Town](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 的状态证据，原创小邮实际两站职业完成后发行最近七期、结构化同日三条工作/交易/对话消息，避免私人数据及虚假现场见闻。432项测试、实际浏览器首期自动发行、展开/刷新与居民回忆验收，真实API0次。

- **v0.158.0 居民爱好像素动作**：参考 [AI Town 的活动与移动](https://github.com/a16z-infra/ai-town/blob/main/convex/aiTown/agentOperations.ts) 及 [角色动画定义](https://github.com/a16z-infra/ai-town/blob/main/data/characters.ts)，原创按真实到达凭证和已稳定脚步显示十种业余像素道具，区别职业动作，观察与实况呈现具体爱好。433项测试、28日NPC指标一致；下一轮优先不同的真实居民活动或玩家互动。

- **v0.159.0 镇报跨日见闻**：参考 [AI Town 权威世界历史](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Generative Agents 时间戳记忆](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/associative_memory.py)，原创上一期的发行截止凭证、跨午夜真实公开事实的单条补录及实际日期，保留其余当天两条和原7期历史。434项测试，28日NPC指标不变，实际浏览器自然发行和刷新，API0次。下一轮优先其他居民行为或互动。

- **v0.160.0 居民爱好交流**：参考 [AI Town 的共享权威交互](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [StardewValleyAIDialogueMod](https://github.com/phenyisole/StardewValleyAIDialogueMod) 的角色当前活动、友谊和接近交流理念，原创按真实爱好到访、近距个性化话题、一人一居民一次、私人证据记忆与共享状态版本检查，普通休闲/职业不被强制打断。436项测试、28日NPC统计一致及实际浏览器对话与刷新通过，API0次。下一轮优先不同类型的探索或合作。

- **v0.161.0 南境潮汐钓点**：参考 [TehPers.FishingOverhaul](https://github.com/TehPers/StardewValleyMods/blob/master/src/TehPers.FishingOverhaul/README.md) 的钓点/条件动态鱼种及 [Tide](https://github.com/Lightning-64/Tide-2) 的钓鱼发现体验，原创月影芦苇滩涨潮与夜间规则、锁定抛竿凭证、两种已有鱼、地图标记及共享时钟CAS，不改变价格/背包/图鉴容量。438项测试、28日NPC指标不变；实际浏览器步行、跨潮收竿与刷新通过，API0次。下一轮优先其他类型生活反馈或多人互动。

- **v0.162.0 公共花圃共种纪念**：参考 [AllOne Garden](https://github.com/nickvd7/allone_garden) 的多人共种与 [AI Town](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 的权威事务记录，原创7轮真实已采收纪念、匿名事件凭证和个人参与角色、旧存档保守迁移，不改变原作物与互助篮经济。440项测试、28日NPC指标一致、双模拟账号浏览器实际第二轮播种/浇水/成熟/采收与刷新验收通过，API0次。下一轮优先近距互动发现。

- **v0.163.0 附近爱好快捷入口**：参考 [Lookup Anything 的上下文发现](https://github.com/Pathoschild/StardewMods/blob/develop/LookupAnything/docs/README.md) 与 [AI Town 的主动交互与活动状态](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创真实附近状态提示和E对话内当前建议/交流、逐次校验与旧成员隔离。未扩大自动安排时间或修改NPC日程；441项测试、28日原事件指标不变；真实浏览器初始位置→咖啡馆→建议→广场实际交流→刷新。API0次。下一轮优先不同类型探索、生活经济或协作。

- **v0.164.0 白曦的阅读交流**：参考 [AI Town 的角色与状态交互](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [Generative Agents 的经历记忆](https://github.com/joonspk-research/generative_agents)，原创三册实际归还凭证、白曦在馆状态与合法近距验证，独立阅读话题、私人一次好感与长期记忆；443项测试、28日NPC统计不变、浏览器实地借阅归还交流刷新通过。API0次。下一轮优先不同角色或其他类型互动。

- **v0.165.0 料理原料指南**：参考 [Lookup Anything](https://github.com/Pathoschild/StardewMods/blob/develop/LookupAnything/docs/README.md) 的实时物品用途与作物状态展示及 [Luanti/Minetest Game](https://github.com/luanti-org/minetest_game) 的采集/制作流程，原创缺量和实际库存、储藏箱、田地、鱼线、季节性采集/商店来源与导航，保留返回配方及进度。445项测试、28日NPC指标不变，实地播种→收获→购买→制作及天气不满足只查看的浏览器验收通过，API0次。下一轮优先实际居民生活互动或多人协作。

- **v0.166.0 可见面包运送**：参考 [AI Town 移动与渲染分离](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [OpenTTD 真实载货状态与车辆精灵](https://github.com/OpenTTD/OpenTTD/blob/master/src/train_cmd.cpp)，原创按实际装载与卸货凭证控制像素面包篮、观察标签及咖啡馆待售柜台，保持原有步态、风雨和NPC经济不变；447项测试、28日NPC统计一致；自然浏览器真实装载→雨天运输→卸货→购买消失验收通过，API0次。下一轮优先不同类型互动或多人协作。

- **v0.167.0 季节食材互助**：参考 [AI Town 权威输入与共享状态](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [StardewValleyMP 的共享协作物资](https://github.com/spacechase0/StardewValleyMP)，原创既有共享篮新增两种真实采集原料库存及配方实时共享来源，不改变跨类别每日限制、私有库存、NPC日程及API。449项测试、28日事件指标不变，双模拟身份浏览器实际采集→存入→领取→烹饪与刷新、私人隔离通过。下一轮优先不同机制或居民行为。

- **v0.168.0 共享寻料额度规划**：参考 [Lookup Anything 的库存与配方状态展示](https://github.com/Pathoschild/StardewMods/blob/develop/LookupAnything/docs/README.md) 和 [AI Town 权威状态输入](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创跨缺料的一次领取选择与保守替代来源建议，明确不预留库存及游戏日刷新。451项测试、28日NPC指标不变；真实来源回放与实际浏览器领取雨露菇、另行钓鱼、烹饪和刷新验证，API0次。下一轮恢复不同角色生活或原创活动。

- **v0.169.0 橙璃的职业访学**：参考 [Generative Agents 事件记忆](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/associative_memory.py) 与 [NpcAdventures 的角色互动](https://github.com/rikai/NpcAdventures)，原创三位实际工作见闻、空闲橙璃近距交流、私人纪念一次好感及结构化证据回忆。453项测试、28日NPC指标不变，浏览器实地走访三位居民、交流及刷新，API0次。下一轮优先不同探索、多人共玩或自然居民生活反馈。

- **v0.170.0 小邮实时邮路巡行**：参考 [AI Town 权威世界与异步行动](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [Generative Agents 事件记忆](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/associative_memory.py)，原创四处候选站点状态卡、实际路线观察和镇报发行凭证，明确抵达不等于工作完成，保留原日程和存档。455项测试、28日NPC指标不变，浏览器自然邮路抵达→工作→发行→刷新验收，API0次。下一轮优先原创探索或多旅人互动。

- **v0.171.0 月影潮镜**：参考 [Ethereal](https://github.com/AntumLuanti/mod-ethereal) 的地方性自然景观及 [Tide](https://github.com/Lightning-64/Tide-2/blob/main/README.md) 的探索图鉴理念，原创退潮晴云天气的三处动态潮镜、真实时钟与站位校验、旧十项里程碑及明信片连接；不改变潮汐通行或鱼获。457项测试、28日NPC统计一致，真实浏览器步行→观察→涨潮→刷新，API0次。下一轮优先其他角色生活互动或多人共玩。

- **v0.172.0 汐舟潮汐实践课**：参考 [NPC Adventures](https://github.com/rikai/NpcAdventures) 的角色活动互动及 [AI Town 权威状态输入](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创涨退潮两次辨识、真实靠近与时间版本验证、独立证据及一次性好感，免费记忆回忆；不改鱼获、采集或居民日程。459项测试、28日事件指标不变，浏览器错误→退潮→涨潮→刷新及聊天验收，API0次。下一轮优先多人协作或实际NPC自主生活。

- **v0.173.0 芦苇滩一站式实地探索**：参考 [Lookup Anything 真实鱼种条件和位置](https://github.com/Pathoschild/StardewMods/blob/develop/LookupAnything/docs/README.md) 与 [Tide 探索图鉴](https://github.com/Lightning-64/Tide-2/blob/main/README.md)，原创汐舟课后可选实际探索，按当前游戏状态集中原有拾贝、观察与钓鱼动作，精确安全岸边路线与当前鱼线条件，不新增任务、资源或奖励。461项测试、28日事件指标不变，浏览器18:30潮镜拾贝→19:00涨潮抛竿→20:30收获与刷新通过，API0次。下一轮优先不同居民自主活动或多人协作。

- **v0.174.0 小邮自主分享镇报**：参考 [AI Town 自主会话记忆](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Generative Agents 事件与会话记忆](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/associative_memory.py)，原创近期真实已发行镇报的一次自然双向转述、独立证据及听者事实记忆，不冒充亲历、不影响原工作证据或既有NPC日程。463项测试；28日原事件指标完全一致，新增16次真实新闻分享，实际浏览器会话与回忆验收，API0次。下一轮优先多人互动或其他类型生活行为。

- **v0.175.0 多人实时匿名观景会合**：参考 [Colyseus 权威多人游戏](https://github.com/colyseus/colyseus) 和 [AI Town 权威移动输入](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创计算双方合法距离与景点距离交集的最短路径、等待有效期与现场状态、安全双人位置版本校验，路线只改变点击者位置，仍由两人自主同意，无身份泄露或增加奖励。465项测试、28日NPC统计不变，双模拟身份实际浏览器7格会合→确认→双方刷新与私人隔离，API0次。下一轮优先其他可玩生活或自主居民行为。

- **v0.176.0 绘溪自主写生画册**：参考 [Generative Agents 的感知、检索与执行](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/persona.py) 和 [NPC Adventures](https://github.com/rikai/NpcAdventures) 的角色特定活动互动，原创真实半小时写生→后续一小时职业完成→永久作品，六幅原创像素画示意、双凭证、独立玩家手册及免费回忆。468项测试、28日原事件指标一致，新增实际写生和作品各1次；自然浏览器草图→画作→实际到访→规则聊天→刷新，API0次。下一轮优先其他职业行为或多人共享生活。

- **v0.177.0 砾石的邻里工具修理**：参考 [Generative Agents 的事件关联记忆](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/associative_memory.py) 与 [OpenTTD 服务维护条件](https://github.com/OpenTTD/OpenTTD/blob/master/src/train_cmd.cpp)，原创角色职业工具修理→实际自然对话交接→后续完整工作使用，三条有限记录，不影响原行为、经济或玩家存档。471项测试，28日原事件/会话指标一致，三个交接与三个用途记录；真实隔离浏览器完成第一条流程并查阅记录、规则回忆、刷新。API0次。下一轮优先可玩生活或联机协作。

- **v0.178.0 星光邮局旅人包裹**：参考 [Luanti Mail](https://github.com/mt-mods/mail) 的独立游戏收件箱与 [Colyseus](https://github.com/colyseus/colyseus) 的服务端权威状态，原创可寄实物池、邮局代保管、明确在线收件人、实地签收/拒收/取回、两方私人投影及D1原子CAS；不新增数据库表、不影响旧存档或API。473项测试，双模拟浏览器真实购买→步行寄送→另一旅人实地领取→刷新、数量守恒及私人隔离。API0次。下一轮优先新探索或多人合作。

- **v0.179.0 居民历史足迹探索**：参考 [AI Town 的权威移动输入和模拟证据](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Luanti 的每玩家坐标HUD](https://github.com/ergolyam/luanti-coord_hud)，原创持久修理/画册记录映射实际历史地标、3个合法格最短路线、独立地图标记与明确步行操作，不覆写任务追踪、不伪造NPC当前坐标或奖励。475项测试、28日原指标一致，旧日志轮转后的浏览器两段实际步行、独立艺术记录、邮路终站及刷新验收，API0次。下一轮优先不同玩家活动或世界体验。

- **v0.180.0 蜜芽实际面包直售**：参考 [FLARE 状态/库存供应商](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference) 与 [Minetest Game Farming](https://github.com/luanti-org/minetest_game/wiki/Farming) 产出与库存概念，原创NPC实际库存可选零售、居民餐食动态预留、共享CAS和外部收入/库存流出守恒核对。477项测试，28日无人购买的事件指标一致；真实购买后8日账本守恒；自然浏览器第2日工位真实出炉→库存5→4、居民收入+3、普通商店独立、回忆及刷新验收，API0次。下一轮优先不同的探索/休闲或多人活动。

- **v0.181.0 四季星图观测小游戏**：参考 [Stellarium 时间驱动星图与显示层](https://github.com/Stellarium/stellarium/blob/master/guide/app_config_ini.tex) 和 [Luanti 星空渲染](https://github.com/luanti-org/luanti/blob/master/src/client/sky.cpp)，原创四个虚构星座几何、晴夜时钟/实际观星台条件、凌晨镜像与私人识别收藏，无外部星图或API依赖。479项测试、28日原事件指标一致；实际浏览器黄昏→晴夜→错误重试→春铃收录、夜铃回忆、刷新；四季和共享隔离规则测试通过。下一轮优先其他可玩生活或多人互动。

- **v0.182.0 双旅人共煮暖湾鱼汤**：参考 [Colyseus 服务端权威共享状态](https://github.com/colyseus/colyseus) 与 [Unified Inventory 原料制作](https://github.com/minetest-mods/unified_inventory/blob/master/README.md)，原创两位旅人的真实原料寄存/补齐/退回、共享爱心餐架原额度及NPC实际用餐闭环、两行CAS和匿名公共证据。481项测试，28日原指标一致，真实双模拟身份浏览器完成寄存、实际步行、共煮、蓝团真实用餐与刷新隔离，API0次。下一轮优先独立可玩探索、地图生活或居民自主行为。

- **v0.183.0 绘溪自主集市展画**：参考 [AI Town 共享世界活动与移动状态](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Generative Agents 的事件记忆](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/associative_memory.py)，原创已完成作品→真实集市停驻→像素展墙与独立现场观画凭证，绘溪长期真实记忆；不强行变更日程、经济和共享公开/私人记录。483项测试，28日原指标一致、额外1次展画，实际浏览器查看0→1、步行观赏、免费回忆和刷新，API0次。下一轮优先独立居民生活或其他可玩探索。

- **v0.184.0 居民夜间实际休息**：参考 [AI Town 引擎节拍与独立状态](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Generative Agents 个体生活日程](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/scratch.py)，原创22–06实际双端停驻观测、16位有界夜间观测/休息记录、全镇实际状态与七夜色带，规则/显式模型问题采用同一测量依据；不把计划、移动或未知时间当成事实。487项测试，28日原事件完全一致，实际浏览器跨午夜与回忆刷新，API0次。下一轮优先具体玩家玩法或多人活动。

- **v0.185.0 汐舟三水钓鱼巡礼**：参考 [Ethereal 区分鱼种与钓点](https://github.com/AntumLuanti/mod-ethereal) 和 [Rejects Quest Mod 实际任务推进](https://github.com/fauxdetox/Rejects-Quest-Mod)，原创接取起的三处指定新鱼线、实际合法抛竿/收竿证据和一次性回访纪念奖励，不消费鱼获、不替代潮汐实践课、公开世界私人隔离及CAS。489项测试，28日原指标完全一致，实际浏览器从接取到三次收获和领赏、回忆与刷新，API0次。下一轮优先检查重复实际面包直售对居民经济和饱腹的压力，保持玩家常驻商店不变。

- **v0.186.0 居民面包供应保护**：参考 [Agora 的需求与库存贸易](https://github.com/nicolagheza/Agora) 和 [OpenTTD 真实货物输送](https://github.com/OpenTTD/OpenTTD)，原创将旅人直售基础保护量4→6、保留在途采购+1、实际富余展示及同面板常驻商店独立原价入口；实际旧规则/新规则28日三旅人竞争＋成熟档复测。新档咖啡馆送达10→24、居民交易100→114、零饱腹880→620；成熟档6→8、22→25、2069→2042，仍可真实直售（2次/1次），不承诺完全无影响。原无人购买指标完全一致，490项测试、实际浏览器低库存普通购→出炉直售→蓝团送达→居民真用餐与刷新，API0次。下一轮优先具体可玩内容或另一类NPC行为。

- **v0.187.0 星旅纪念架**：参考 [Luanti Awards 玩家实际成就](https://github.com/asuna-mt/awards) 与 [MultiCraft Itemframes 装饰展示](https://github.com/MultiCraft/Itemframes)，原创真成就凭证→采集/工坊制作→个人小屋三格选择与像素视觉，无重复领奖，锁定未获得成就、实际位置、旧存档、私人隔离。492项测试，28日原事件指标完全一致，实际浏览器采集制作陈列及刷新，API0次。下一轮优先不同的居民生活、多人互动或新的探索玩法。

- **v0.188.0 居民自主观画**：实地休闲完整半小时，实际展画证据、每居民每画一次、访客名册与真实记忆问答；维持原日程和独立私人纪念。参考 [AI Town 的 Agent 活动与会话分离](https://github.com/a16z-infra/ai-town/blob/main/convex/aiTown/agentOperations.ts)，不复制素材。

- **v0.189.0 特殊鱼出没时刻表**：参考 [Minetest Fishing](https://github.com/MinetestForFun/fishing) 的差异鱼种与钓鱼规则，原创按现有小镇固定天气、季节及潮汐边界合并连续开放区间，显示游戏时间剩余与下一窗口，不改真实抛竿权限及鱼获。496项测试、实际浏览器跨午夜雨天抛竿收竿及刷新。下一轮优先实质多人或居民生活。

- **v0.190.0 居民自主艺术交流**：参考 [AI Town 会话与记忆](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)、[Generative Agents 关联记忆](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/associative_memory.py)，原创真实居民观画→自然会话→画师实际回复→画廊回顾及当事人记忆，无额外会面或奖励；498项测试、实测自然会话与刷新，API0次。下一轮优先不同的可玩内容或多人合作。

- **v0.191.0 双旅人星灯棋**：参考 [boardgame.io 回合制状态](https://github.com/boardgameio/boardgame.io) 和 [Colyseus 服务端权威](https://github.com/colyseus/colyseus)，原创公共棋桌状态机、现场双方同意/轮流移动、D1 CAS、真实胜负匿名事件、可取消与超时恢复，无赌注和奖励，保留原NPC棋局与隐私。500项测试、双模拟身份浏览器完成5步星位胜及刷新，API0。下一轮优先不同的NPC或单人生活。

- **v0.192.0 小屋夜间休息到清晨**：参考 [Minetest Game Beds](https://github.com/minetest-game/beds) 单人夜间休息与共享时钟隔离，原创实际近距固定床夜晚开放、最多16次真实引擎节拍、既有作物/鱼线/居民/日历自然演化、明确暂停并私人凭证，不让一个旅人改变共享世界。502项测试、浏览器真实休息至06:00后收竿与收获及刷新，无新API。下一轮优先其他NPC生活或地图玩法。

- **v0.193.0 夜铃自主四季星谱**：参考 [AI Town 活动与记忆解耦](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创真实晴夜观星台半小时研读→四季公开星谱→夜铃真实问答，保留个人星图谜题与日程，不凭空补旧档。自然28日4幅、原指标一致，504项测试和浏览器实际观测与刷新、API0。下一轮优先地图或可玩任务，避免连续重复星谱。

- **v0.194.0 可见星灯棋桌与棋友会合**：参考 [boardgame.io 服务端权威棋局同步](https://github.com/boardgameio/boardgame.io/blob/main/docs/documentation/multiplayer.md)，原创地图实体像素棋盘、清晰实时入口、匿名合法步行会合且需另外同意入座/落子；共享及个人版本守卫，不暴露棋友身份。506项测试、实际双模拟旅人9格会合落子与刷新。下一轮优先原创地图探索或不同居民生活。

- **v0.195.0 地图鱼线提醒与快速回程**：参考 [AI Town 真实位置与交互分离](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [Solarus 地图实体](https://docs.solarus-games.org/tutorials/getting-started/map-editor/)，原创个人真实鱼线的状态、地图可点击标牌与合法返回路线，近距主动收竿、跨世界隔离。508项测试、实际抛竿→离开→咬钩→切换世界→9格返回并收竿刷新，真实API0。下一轮优先不同居民生活或全新可玩探索。

- **v0.196.0 居民棋友单人入口**：参考 [Lichess 的人机游戏与线上大厅分离](https://github.com/lichess-org/lila) 和 [AI Town 真实位置与活动规则](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创真实空闲人员筛选、合法距离排序及接近、明确进入/开局、私人续局独立于公共棋桌。510项测试及实际3格会合、白曦对局与刷新，API0。下一轮优先不同地图探索、NPC生活或玩家实际活动。

- **v0.197.0 居民需求可见地图图层**：参考 [LibColony 实际饱腹/社交需求与自主任务](https://github.com/mafik/libcolony) 和 [OpenTTD 状态界面](https://wiki.openttd.org/en/Manual/Status%20bar)，原创当前世界实际需求颜色、值、已受助标记和小地图、直接帮助卡入口；完全只读投影，真实走动、物品消耗、日限制仍原校验。512项测试、实际绘溪双需求→真实供餐和问候→恢复、刷新及图层关闭，API0。下一轮优先新的地图探索/职业内容。

- **v0.198.0 图书馆居民自主读报**：参考 [AI Town 的实际活动与 Agent 记忆](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [Generative Agents 的观察/记忆](https://github.com/joonspk-research/generative_agents)，原创真实休闲阅读两端和同一已发行镇报→本人第一份读报证据，区分报纸报道、真实会话及亲眼目击。自然28日新增白曦#221和橙璃#222两项，其他指标一致；515项测试、浏览器实际阅读和问答刷新、API0。下一轮优先玩家实地探索，或有条件的不同居民行动。

- **v0.199.0 三处实体风景长椅**：参考 [Solarus 地图实体与持久交互](https://docs.solarus-games.org/lua-api/map-entities/chest/) 和 [SuperTuxKart 探索挑战](https://supertuxkart.github.io/stk-website/Discover)，原创池畔/松泉/风铃三个非地标实体格、玩家连续静坐与走动中断、私人风景记录、明确完成，保持原地图可通行性及世界活动。517项测试、实际三处走动静坐和刷新，API0。下一轮可优先不同生活交互、地图探索或NPC自治。

- **v0.200.0 远东溪谷地图扩建**：参考 [Tiled 地图尺寸及碰撞/对象层](https://docs.mapeditor.org/en/latest/manual/maps/) 与 [AI Town 的共享地图与引擎](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创68×42扩展、第五桥和两处真实新地标、局部视角、小地图适配、既有区域保存不回退。519项测试、原内部地图逐格保留、28日原NPC指标一致、浏览器实际53+20格跨桥和两章、刷新，API0。下一轮可继续补远东溪谷专属探索/居民自主行动，保持旧日程指标并验证真实抵达。

- **v0.201.0 溪谷晨昏自然观察**：参考 [Biome Lib](https://github.com/minetest-mods-camp/biome_lib) 的局部环境条件与 [Minetest Game](https://github.com/luanti-org/minetest_game) 的休闲探索，原创花露、暖金木台光纹、双时段实地记录、独立溪谷纪念与旧11项里程碑保留。521项测试、28日NPC行为指标一致、实际浏览器完整两时段路线和刷新保存，API0。下一轮优先独立且确实抵达溪谷的居民自主行程，避免篡改现有约会计划。

- **v0.202.0 自主溪谷写生**：参考 [AI Town 的路径移动/行动引擎](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Generative Agents 的日常计划及地点状态](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/scratch.py)。玩家实际探索开启区域后，绘溪独立中午出游、真实抵达停驻半小时、证据记忆、回住所工作；保留旧邀约与私人档案隔离。523项测试、未探索原28日指标完全一致，开启后职业/交易/家餐/货运不降，实际浏览器走21格、见闻、返程和刷新，API0。下一轮可继续让其他居民参与新地图或将写生见闻扩展成实际作品。

- **v0.203.0 溪谷写生到正式作品**：参考 [Generative Agents 的真实经历与行动](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/persona.py) 、[开放式画廊收藏展示](https://github.com/mocaOS/moca-website)，原创已核实溪谷写生#482→画室实际工作→集市实际展出→居民和旅人实际观画。经典六景收藏不回退，新增第7幅花坡画。525项测试、默认28日指标完全一致，已探索世界只增加真实艺术证据与一条感想，浏览器完整时间链与刷新通过，API0。下一轮优先其他独立生活和探索玩法。

- **v0.204.0 溪谷蝶谱**：参考 [Minetest Game 蝴蝶与萤火虫环境实体](https://github.com/luanti-org/minetest_game/issues/2786) 和 [Ethereal 生态区域](https://github.com/AntumLuanti/mod-ethereal)，原创三类非捕捉式蝴蝶、四个真实栖息格按时钟换位、可见地图与安全合法接近、过时状态校验，个人图鉴独立保存。527项测试，原已探索及未探索的自然模拟指标精确一致，实际三种追踪/刷新、API0。下一轮优先不同生活或协作玩法。

- **v0.205.0 双旅人共同观蝶**：参考 [Colyseus 服务端权威同步](https://docs.colyseus.io/state) 和 [AI Town 位置/会话验证](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创同一动态蝴蝶双旅人意愿、合法实际位置、60秒等待、过时/离线/并发拒绝，匿名公共纪念和个人参与档案。旧自然模拟指标不变、529项测试及双模拟浏览器换位后真正会合完成，API0。下一轮可优先不同居民生活行为或者提升复杂地图导航。

- **v0.206.0 目的地搜索与路线预览**：参考 [Godot NavigationAgent 路线查询/跟随分离](https://docs.godotengine.org/en/latest/tutorials/navigation/navigation_using_navigationagents.html) 与 [AI Town 的引擎实际路径移动](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创名称/区域/服务/NPC职业搜索，单源合法距离场、紫色独立预览、明确步行并重新校验、移动居民路线更新和世界隔离。531项测试，原28日两类模拟完全一致、实际69格地标与51格居民路线/清除/换世界验证，API0。下一轮优先不同居民生活和玩家交互。

- **v0.207.0 双人观蝶交汇路线**：依据实际双人位置回归发现交集路径缺口，参考 [Godot NavigationAgent2D](https://docs.godotengine.org/en/4.5/classes/class_navigationagent2d.html) 的真实目标距离与 [Colyseus 权威状态同步](https://docs.colyseus.io/state)，原创两个合法半径交集最短路径、明确移动与独立确认、双方版本及新蝴蝶位置校验。533项测试、实际两模拟旅人1格会合、刷新及原两类28日指标一致，API0。后续优先不同实际生活内容。


- **v0.208.0 青禾的农事实习手册**：参考 [godot-farming 的播种浇水收获阶段](https://github.com/dongyu-games/godot-farming) 与 [Bloomrise 的居民引导农事教程](https://github.com/Ellemire/Bloomrise)，原创实际种植链证据、两种必修及选修花卉、合法接近青禾与私人一次性证书。不补写旧历史、不改变作物产量和经济。536项测试、两类28日指标完全一致，实际浏览器完整种植、走近核验、刷新和免费对话验证，API0。下一轮优先不同的居民生活或协作内容。


- **v0.209.0 移动居民提前会合**：参考 [AI Town 的引擎移动到实际目的地](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [HelloStardew 读取居民当前行程](https://github.com/HeptaneL/helloStardew)，原创当前坐标与已承诺行程终点分离、锁定选择、等待与真实抵达区分、改道后旧路线失效且不自动追逐。537项测试，实际浏览器从集市等候到目标改道、再走画室与世界切换，API0。下一轮优先新增不同居民生活或合作玩法。


- **v0.210.0 汐舟自主码头试钓**：参考 [Starfield Pastoral 的天气钓鱼及独立居民日程](https://github.com/ChangQingElysium/Starfield-Pastoral) 和 [AI Town 的稳定引擎节拍](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创匿名观察牌、真实职业完成后连续停驻60分钟的抛竿放流、事件证据和像素鱼竿。540项测试、28日原活动完全一致（开放后7抛竿/3放流/4中断）、实际浏览器工作至放流、聊天与刷新验证，API0。下一轮可做不同居民活动或让旅人在真实试钓时留下独立观察笔记。


- **v0.211.0 现场试钓观察笔记**：参考 [AI Town 权威位置与引擎状态](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，把既有汐舟真实放流事件与旅人实际驻留的私人笔记分离，新增明确开始/结束、移动中断、过时状态及并发校验。543项测试、实际浏览器移动取消再驻留30分钟、登记与刷新、公共切换验证，API0。下一轮优先其他居民的实际生活或多人新活动。


- **v0.212.0 汐舟当前与历史对话一致性**：根据实际第8天第二次抛竿回归修复旧记录覆盖当前状态，参考 [Generative Agents 区分当前状态与记忆](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/scratch.py)。原创当前/回忆/同问区分、当前进度、证据门控和模型上下文分离。545项测试，实际浏览器第二轮0→30→完成时当前与旧回忆变化正确，模拟供应商检查双世界请求，真实API0次。下一轮优先不同居民生活或多人玩法。


- **v0.213.0 小邮真实邮路巡访**：参考 [QuestFramework 的位置触发与阶段任务](https://github.com/Caco-o-sapo/QuestFramework/blob/master/docs/content-pack-guide.md) 与现有真实镇报工作链，原创接取时冻结真实两站、按顺序合法回访、实地向小邮交报告及私人纪念。548项测试，实际浏览器从领取到两站回访、交付、聊天与刷新；公共私人隔离，API0。下一轮优先不同生活内容或合作玩法。


- **v0.214.0 星羽雀旅行伙伴**：参考 [Petz 的跟随、休息与可选照料](https://github.com/toddllm/petz)，原创私人游戏旅伴、真实位置领养、像素贴身跟随、1份星莓/游戏日可选照料、回小屋与出游。550项测试、实际浏览器领养/喂养/休息/移动/刷新及隔离验证，API0。后续优先让已领养伙伴有不同可见互动，同时不增添繁重日常。


- **v0.215.0 星羽雀四景旅行册**：参考 [Petz 自主跟随与停留](https://github.com/toddllm/petz) 的伙伴状态与本项目合法路径，引入原创四处景点、实际带伴到达、明确登记与永久私人记忆；不增加资源、照料要求或真实模型调用。下一轮优先不同居民的实际生活或多人合作。


- **v0.216.0 居民休闲信号**：参考 [AI Town 的真实路径与活动](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [Schedule Viewer 的当前居民位置展示](https://github.com/BinaryLip/ScheduleViewer)，原创地图实时休闲信号、在途与已到分离、主动会合及当前抵达证据守卫，不自动延长或消耗模型。下一轮优先不同可玩内容或多人合作。


- **v0.217.0 多人长椅同坐**：参考 [Luanti Emote 的坐姿动画](https://github.com/minetest-mods/emote) 与 [Colyseus 权威状态同步](https://github.com/colyseus/colyseus)，原创当前公开坐姿布尔值、实际长椅坐标/时间校验、异步位置与动作同步及人数；不公开个人笔记或计时，不增加奖励和API。下一轮优先可玩合作或不同居民生活。


- **v0.218.0 星羽雀四景最短同行路线**：参考 [Godot 网格寻路](https://docs.godotengine.org/en/4.5/classes/class_astargrid2d.html) 与实际小镇行程回归，原创格子×未访问景点状态的精确 BFS、可选回家终点、动态重算及明确下一站移动；不自动登记、不耗模型。下一轮优先不同NPC生活或多人活动。


- **v0.219.0 居民双人对话观察镜头**：参考 [AI Town 的参与会话和实际移动](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 及 [Godot Camera2D](https://docs.godotengine.org/en/4.5/classes/class_camera2d.html)，原创同一有效会话的双人中心、真实近距与视觉插值保护、双入口、自动结束和不移动旅人。下一轮优先不同可玩内容或居民自主日程。


- **v0.220.0 双田实时农事提醒**：参考 [Stardew Mods Data Layers 的成熟作物显示](https://github.com/Pathoschild/StardewMods/blob/develop/DataLayers/docs/README.md) 及 [Lookup Anything 的实际成熟信息](https://github.com/Pathoschild/StardewMods/blob/develop/LookupAnything/docs/README.md)，原创两块田的独立真实状态、合法返田、显式浇水/收获和容量守卫；不更改经济或API。下一轮优先新的居民生活或多人合作。


- **v0.221.0 农事实习浇水时机提示**：基于实际双田回归发现普通收获与实习有效凭证的区别，参考 [Bloomrise 的真实农事教程](https://github.com/Ellemire/Bloomrise) 及 [Lookup Anything 作物水分状态](https://github.com/Pathoschild/StardewMods/blob/develop/LookupAnything/docs/release-notes.md)，原创真实播种、浇水截止与凭证判定提示、第一块田7星币指南；不改服务端成长、费用或奖励。下一轮优先居民自主生活或多人玩法。


- **v0.222.0 居民真实用餐动态**：参考 [AI Town 的世界状态与客户端渲染](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 及 [StanfordHCI Generative Agents 的经历记忆](https://github.com/StanfordHCI/genagents/blob/main/README.md)，原创仅当前真实餐食凭证的地图标记与需求卡、只读观察入口；保留会话、职业、经济规则和私人赠餐边界。下一轮优先新的可玩居民生活或多人协作。


- **v0.223.0 星夜鳗暖煲**：参考 [Luanti Food 的原料与食物配方](https://github.com/rubenwardy/food) 和 [Terminal-Farming 的熟食与实际消耗](https://github.com/artofscripting/Terminal-Farming)，原创夜钓鱼获+农田向居民食物援助的完整链条、24项图鉴和14项成就、实际爱心餐取用证据、共享CAS隔离。下一轮优先不同类别的NPC生活或合作玩法。


- **v0.224.0 月影图书馆镇报读书会**：参考 [AI Town 的真实世界状态与互动](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [NPC Dialogue Log 的个人对话历史](https://github.com/JoinFreeMe/npc-dialogue-log)，原创两位实际读报者的近距互动、真实报道凭证、永久私人纪念和CAS隔离；修复浏览器与服务端共享地点别名，新增VM回归。后续优先多人活动或不同居民自主生活。


- **v0.225.0 多人协作实时召集**：参考 [Colyseus 的权威房间及实时匹配状态](https://github.com/colyseus/colyseus) 和 [KAPLAY 的多人状态同步](https://github.com/kaplayjs/kaplay-site/blob/main/docs/guides/integrations/0_multiplayer_with_colyseus.mdx)，原创在既有位置心跳投影三类有效匿名等待登记、客户端保守倒计时、主动同步打开活动与原服务端确认分离。无需新网络循环、模型请求或额外奖励。下一轮优先不同居民自主生活或其他实质玩法。


- **v0.226.0 青禾果园气象观察册**：参考 [AI Town 的世界状态与活动执行](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [Generative Agents 的现场感知记忆](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/perceive.py)，原创实地开启、完成职业后连续30分钟实际工作与气象一致性、四种天气永久证据及可见观察动作。默认未开启时不改仿真。下一轮优先不同居民生活或多人共建。


- **v0.227.0 居民纪念来信当面回执**：参考 [FLARE 的实际交互任务状态](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference) 和 [AI Town 的会话记忆](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创四封信的已读→寻找实际寄信人→主动回应→永久私人回执；保留跑动、休息与会话守卫，原信箱和友谊活动兼容。下一轮优先不同居民生活或多人共建。


- **v0.228.0 多人同钓**：参考 [Colyseus 的服务器权威位置与状态同步](https://github.com/colyseus/colyseus) 和实际现有鱼线、位置心跳，原创仅在真实在场钓鱼时投影钓点及角色鱼竿，钓点同钓人数和公开名单，离场或结束即撤销。独立鱼获不混合、不新增网络循环或模型请求。后续优先新的居民自主生活。


- **v0.229.0 齿轮工坊工具回访**：参考 [Generative Agents 的现场观察和关联记忆](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/perceive.py) 及 [记忆检索](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/retrieve.py)，复用原修理→交接→实际职业使用链条，只在后续真实自然会话中生成使用反馈，保存实际事件ID和出处；可在工坊开启，不强制路线或新会话。下一轮优先不同的自由生活或协作玩法。


- **v0.230.0 私人月湾水景缸**：参考 [Stardew Aquarium 开源模组的动态水族展示](https://github.com/ChroniclerCherry/stardew-valley-mods)，原创采集→工坊制作→小屋摆放→真实鱼获保管与取回，五种鱼的像素水景展示；不复制素材、不增加鱼获、奖励、保养负担或模型消耗。后续优先不同NPC生活与多人共建。


- **v0.231.0 居民真实步行足迹**：参考 [Godot AStarGrid2D 的合法格子路径](https://github.com/godotengine/godot/blob/master/doc/classes/AStarGrid2D.xml) 与 [AI Town 的模拟引擎路径](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，但原创新增权威引擎已实际走过的轨迹，不从未来目标倒推。6节拍连续合法校验、观察镜头区分金色实际与青色规划、公共NPC与私人角色数据分隔。下一轮优先新的自由生活或多人活动。


- **v0.232.0 自选地标印章路线**：参考 [Godot 的合法网格寻路](https://github.com/godotengine/godot/blob/master/doc/classes/AStarGrid2D.xml) 及 [Route Explorer 多站路线优化](https://github.com/kimutaiwycliff/isochrone-map)，原创4站以内格子×景点掩码精确搜索，逐站主动盖章，世界分离的浏览会话选择与真实剩余路径。复用星羽雀路线不改原行为。下一轮优先真实居民自主生活或多人活动。


- **v0.233.0 青禾果园气象分享**：参考 [Generative Agents 现场感知与记忆](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/perceive.py) 和 [AI Town 真实状态与会话](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创既有实际气象笔记→自然双向会话→有出处的听闻记录，不伪造亲历、无额外路径、报酬与模型调用。后续优先多人可玩活动。


- **v0.234.0 双旅人包裹感谢卡**：参考 [Colyseus 权威房间与私有状态](https://github.com/colyseus/colyseus) 和 [Luanti personal_log 共享书信笔记](https://github.com/minetest-mods/personal_log)，原创依附真实签收记录的固定三选一回执，原收件人一次、邮局位置、双存档CAS、双方投影与私人事件隔离。无需额外物品或API调用。下一轮优先新的居民生活或地图活动。


- **v0.235.0 夜铃四季星谱对读**：参考 [AI Town 权威居民实际活动](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [Lookup Anything 居民事实状态](https://github.com/Pathoschild/StardewMods/blob/develop/LookupAnything/docs/README.md)，原创双份独立本季真实观测凭证、晴夜现场交流、私人纪念与规则/模型上下文证据分离；不增加自动推断或改变NPC日程。下一轮优先地图探索或多人实质活动。


- **v0.236.0 潮岸漂流札记**：参考 [Lookup Anything 采集事实与位置](https://github.com/Pathoschild/StardewMods/blob/develop/LookupAnything/docs/README.md) 和小镇既有权威潮汐，原创三处轮换真实地图拾取、下一次有效时段、私人匿名札记与公开同潮汐独立进度。下一轮优先多人实际活动或居民自主生活。


- **v0.237.0 面包代售反馈簿**：参考 [Generative Agents 现场感知、经历检索与计划执行](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/persona.py)，原创物流→真实购买用餐→自然会话反馈，区别蓝团实际送货与听闻售出，不增加自动行程、资源和模型消耗。下一轮优先多人玩法或新区域探索。


- **v0.238.0 双旅人星灯合阵**：参考 [boardgame.io 阶段与回合](https://github.com/boardgameio/boardgame.io) 和 [Colyseus 权威状态同步](https://github.com/colyseus/colyseus)，原创小镇合作翻灯谜面、双角色同意及近距校验、12步重试、并发与公开投影隔离。后续优先物理地图活动或居民自主生活。


- **v0.239.0 广场实体合阵与实时寻伴**：参考 [Colyseus 状态同步](https://github.com/colyseus/colyseus) 和 [NPC Map Locations 地图标记](https://github.com/bouhm/stardew-valley-mods/tree/main/NPCMapLocations)，原创复用在线心跳的匿名灯阵投影、过期降级、九灯台地图交互与位置验证等待提示。下一轮优先独立居民生活或区域探索。


- **v0.240.0 居民真实步行热度地图**：参考 [AI Town 引擎位置历史](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Leaflet.heat 点位聚合](https://github.com/Leaflet/Leaflet.heat)，原创仅对现有权威合法足迹的最近30/90/180分钟做按格去重聚合、可视化与热点观察，不引入依赖或新历史存储。下一轮优先独立地图玩法或居民自主行为。


- **v0.241.0 居民旅途合影册**：参考 [AI Town 实际靠近交互与独立角色行为](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创十位居民空闲现场的私人单次纪念、可导航的实况机会、服务器校验位置和当前时钟、固定小镇像素双人卡。自然仿真首日十位均有机会。下一轮优先新的居民自主生活逻辑或地图互动。


- **v0.242.0 月影共读书架**：参考 [Generative Agents 经历的记忆与检索](https://github.com/joonspk-research/generative_agents) 和 [AI Town 真实状态与发动行为](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创可选开放世界级书架，完成职业后实际空闲阅读、一次/人/日、优先接力另一位的已读册、顺序证据与无虚假同场，原事件计数保持。后续优先真实生活新链路或物理地图互动。


- **v0.243.0 五桥漫游**：参考 [boardgame.io 可验证移动与状态机](https://github.com/boardgameio/boardgame.io) 及既有权威网格路径，原创真实跨桥入岸→桥面→对岸的私有单次凭证、分段持久状态及桥岸导航。下一轮优先NPC自治或新资源玩法。


- **v0.244.0 果园留种与循环种植**：参考 [Luanti Minetest Game farming 种子与收成循环](https://github.com/luanti-org/minetest_game/wiki/Farming)，原创私人单槽晾晒台、真实作物1→种子包1、30分钟成熟、上限3、无需星币的自留种种植及原农田规则。下一轮优先新增地图互动或居民自主生活链。


- **v0.245.0 月影共读后自然交流**：参考 [AI Town 权威会话与实际位置](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创同书双人独立实际阅读→图书馆自然会合→双向读后交流→关闭后留下可持久验证的证据，三册最多各一次，不改原生活路线及事件数量。下一轮优先不同地图互动或多人合作。


- **v0.246.0 星灯夜巡**：参考 [Godot AStarGrid2D 的合法格子导航](https://github.com/godotengine/godot/blob/master/doc/classes/AStarGrid2D.xml)，原创基于小镇真实街灯和夜间光照的三处现场检查、同夜跨午夜归档、私有最近7份报告、清晰全图标记与并发隔离。下一轮优先多人合作或不同居民自主生活。


- **v0.247.0 附近在线旅人快捷互动**：参考 [AI Town 的真实世界位置与会话](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Colyseus](https://github.com/colyseus/colyseus) 的权威多人同步理念，复用原在线心跳的有界合法距离投影，真实3格相遇时主动公开挥手，堵住隔河误判，同步过期关闭，不增加网络循环。下一轮优先NPC自主生活或公共合作。


- **v0.248.0 居民合作九灯**：参考 [boardgame.io 状态、回合与行动](https://github.com/boardgameio/boardgame.io/blob/main/docs/documentation/concepts.md) 和 [AI Town 权威世界节拍](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，复用现有九灯纯函数，原创居民棋桌、自然同场闲暇两节拍逐次操作、有限规则求解、打断取消、历史凭证及回忆。玩家棋局完全独立，7日原事件计数一致。下一轮优先不同地图活动或多人合作。


- **v0.249.0 小屋旅行合影墙**：参考 [Luanti 家具模组的私人布置](https://github.com/minetest-mods/ts_furniture) 和 [Stardew Content Patcher 的像素肖像与家具](https://github.com/Pathoschild/StardewMods/blob/develop/ContentPatcher/docs/author-guide.md)，原创双固定画框引用既有实地旅行照片证据，独立私人展示、清晰像素渲染及可逆替换，原相册及道具不变。下一轮优先独立多人玩法或不同居民自主活动。

- **v0.250.0 居民合阵现场与回放**：参考 [NPC Map Locations](https://github.com/bouhm/stardew-valley-mods/tree/main/NPCMapLocations) 的实际地图位置呈现和 [boardgame.io](https://github.com/boardgameio/boardgame.io) 的行动日志思想，原创居民真实现场提醒、复用公共心跳的小快照、只读历史逐步回放及事件证据，避免把取消当胜利或回放改变世界。623项测试通过，实际浏览器自然现场、取消、完整历史回放已验收。下一轮优先不同生活活动或多人合作。

- **v0.251.0 长椅自由小憩与星羽雀陪伴**：参考 [Pets Enhanced](https://github.com/SunkenLace/PetsEnhancedMod) 的旅行伙伴互动和 [Petz](https://github.com/toddllm/petz) 的跟随/停留姿态，原创复用三张真实长椅，将已收录后自由小憩与首次观景证据分开，保留公共坐姿同步、私有历史和星羽雀实际坐下动画。后续优先不同居民自主活动或多人玩法。

- **v0.252.0 居民真实爱好分享**：参考 [Generative Agents 经历检索](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/retrieve.py) 与 [AI Town 对话、真实世界及记忆](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创基于完整休闲凭证的自然邻里分享，明确听者与亲历者，单次去重、实际会话结束才归档，保留原有高优先级话题、事件和互动证据计数。下一轮优先新区域活动或多人合作。

- **v0.253.0 私人垂钓日志**：参考 [Tide 2 钓鱼日志](https://github.com/Lightning-64/Tide-2) 与 [Fishing Logbook](https://www.curseforge.com/stardewvalley/mods/fishing-logbook)，原创真实抛竿和收竿双凭证、气候/潮汐/鱼饵/等待详情、最近12份私人记录与三钓点统计。另按 [GitHub Issue Forms](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms) 新增中文安全反馈表单与贡献指南。后续优先新的居民自主活动或多人合作。

- **v0.254.0 双旅人同坐纪念**：参考 [Colyseus 权威状态同步](https://docs.colyseus.io/state) 和 [Colyseus 预留座位过期语义](https://github.com/colyseus/docs/blob/master/pages/sdk.mdx)，原创双身份实际同椅坐姿、双方各自同意、原始坐姿有效期、双角色和世界版本校验、单日公共事件和私人参与记录。后续优先新的居民生活或地图探索。

- **v0.255.0 同坐邀约实时地图提示**：参考 [Colyseus 增量权威同步](https://docs.colyseus.io/state) 与 [NPC Map Locations 实际地图标记](https://github.com/bouhm/stardew-valley-mods/blob/main/NPCMapLocations/docs/README.md)，原创复用公共心跳的匿名同坐提醒、原始坐姿验证、自动失效及长椅标记快捷入口，不新增网络轮询、自动加入或私人字段。下一轮优先不同居民自主生活或地图探索。

- **v0.256.0 同坐邀约完整加入引导**：参考 [Godot AStarGrid2D](https://docs.godotengine.org/en/4.4/classes/class_astargrid2d.html) 与 [Colyseus 权威状态](https://docs.colyseus.io/state)，复用合法网格路线与原坐姿服务端校验，提供跨椅起身前往、抵达明确坐下及独立同意的流程。下一轮优先居民自主生活或地图探索。

- **v0.257.0 地标居民休闲足迹**：参考 [Generative Agents 地点与经历记忆](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/persona.py) 与 [AI Town 事件驱动生活](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创由已有完成凭证反向查看地标休闲史，保留真实证据与地标/居民双向入口。下一轮优先真实居民生活或地图交互。

- **v0.258.0 采集地图与开放时间**：参考 [NPC Map Locations 实际地图标记](https://github.com/bouhm/stardew-valley-mods/blob/main/NPCMapLocations/docs/README.md) 和 [Climate API 季节天气](https://github.com/t-affeldt/climate_api)，原创六节点快捷卡、合法路线与权威采集开放预报，仍需自己走近并明确采集。下一轮优先不同居民自主活动。

- **v0.259.0 地标艺术亲历覆盖**：参考 [Generative Agents 事件与聊天分离的记忆结构](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/associative_memory.py) 和 [AI Town 共享世界与记忆](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，将原有实际写生和现场观画凭证加入已有地标休闲足迹，角色明确、限量、只读。下一轮优先新互动或居民生活。

- **v0.260.0 委托物品来源与返回路线**：参考 [Lookup Anything 动态物品信息](https://github.com/Pathoschild/StardewMods/blob/develop/LookupAnything/docs/README.md) 与 [Rejects Quest Mod 物品交付任务](https://github.com/fauxdetox/Rejects-Quest-Mod)，原创复用当前角色物品来源指南、午夜风险提示及明确往返入口，旧委托因日期和角色状态失效。下一轮优先不同NPC生活或探索。

- **v0.261.0 委托午夜前的可选加速**：参考 [Minetest Game 农事生长与水分](https://github.com/luanti-org/minetest_game/wiki/Farming)，原创复用真实作物浇水资格与已有鱼饵规则，保留普通时长、条件估计及严格午夜限制。下一轮优先不同的居民自主生活或地图互动。

- **v0.262.0 汐舟银杏四季手记**：参考 [Generative Agents 亲身观察与记忆流](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/reverie.py)，原创实地开放公园观察牌后按小镇季节与现有实际散步选择记录目标，必须从真实抵达继续实际停驻半小时才写入一季；四季独立亲历记忆、双向入口和问答。原生活节拍不变，后续优先其他NPC社交或共同事件。

- **v0.263.0 附近地标 F 键交互**：参考 [Lookup Anything 的上下文快捷查看](https://github.com/Pathoschild/StardewMods/blob/develop/LookupAnything/docs/README.md)，原创依据权威玩家位置与合法三格范围自动出现快捷卡，键盘或触控均只查看地点、不自动交易或移动。下一轮优先不同地图活动或NPC生活。

- **v0.264.0 银杏手记精准季节召回**：参考 [AI Town 的状态与记忆检索分离](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创将指定季节、缺失事实、当前观察和总览分开，规则和真实模型采用同一可核验记录；在第23天准确找回第1天原始亲历。下一轮优先不同NPC互动或地图活动。

- **v0.265.0 F键对象互动补充**：参考 [Lookup Anything 对象级快捷查看](https://github.com/Pathoschild/StardewMods/blob/develop/LookupAnything/docs/README.md)，原创在无合法附近地标时复用现有真实采集和长椅互动范围、对象状态与原卡片，保持原地标优先且不开启任何自动拾取或坐姿。下一轮优先不同居民行为或地图玩法。

- **v0.266.0 居民银杏见闻分享**：参考 [AI Town 状态、代理和对话分离](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Generative Agents 的观察记忆](https://github.com/joonspk-research/generative_agents)，原创在已有自然对话中共享汐舟实际四季记录，保留来源、听者与对话凭证，不强行移动或创造亲历。后续优先不同地图或联机活动。

- **v0.267.0 三处户外野餐手册**：参考 [Luanti Minetest Game 食物物品](https://github.com/luanti-org/minetest_game/blob/master/mods/default/craftitems.lua) 与 [Lookup Anything 情境物品信息](https://github.com/Pathoschild/StardewMods/blob/develop/LookupAnything/docs/README.md)，原创实际地图长椅静坐、游戏天气与时间、个人库存明确享用和独立纪念册；不新增数值优势，公共世界不保存个人餐点数据。下一轮优先居民活动或有实际参与的多人玩法。

- **v0.268.0 居民真实同路回放**：参考 [AI Town 引擎权威状态及客户端渲染分离](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [Colyseus 状态同步](https://github.com/colyseus/colyseus)，原创使用既有同步微步足迹判断实际同路片段，地图中提供双路线逐格及连续回放，无新行为或事件。下一轮优先不同实体协作或真实职业活动。

- **v0.269.0 野餐时机与天气预报**：参考 [Lookup Anything 游戏状态就绪时间](https://github.com/Pathoschild/StardewMods/blob/develop/LookupAnything/docs/README.md)，原创使用小镇真实日历和最早完成判断坐下前/后的夜晚边界；不扩大行为资格，独立风景和同坐不受影响。下一轮优先实际NPC自主活动或不同联机玩法。

- **v0.270.0 面包坊居民共同研方**：参考 [AI Town 权威模拟与独立 Agent 行为](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Generative Agents 亲历和记忆](https://github.com/joonspk-research/generative_agents)，原创结合原有雨雪避雨日程、职业实际进度与连续驻留，居民真实共同研究半小时。可观察开始、取消、完成及独立证据，原日程与经济不改。下一轮优先不同地图活动或真实联机合作。

- **v0.271.0 东溪定向漫跑**：参考 [Godot 官方网格 A* 导航示例](https://github.com/godotengine/godot-demo-projects/tree/master/2d/navigation_astar) 与 [AStarGrid2D](https://github.com/godotengine/godot/blob/master/doc/classes/AStarGrid2D.xml)，原创基于现有合法步行引擎的自由顺序三点回环、最短步数对照及可重复私人最佳；现场路线和绕路实际计入，不增加地图障碍或API。下一轮优先不同多人合作或居民真实生活。

- **v0.272.0 月影旅人荐书架**：参考 [BookWyrm 社交阅读与书架](https://github.com/bookwyrm-social/documentation/blob/main/content/using_bookwyrm/main-menu.md) 及 [Colyseus 权威多人同步](https://github.com/colyseus/colyseus)，原创基于已有真实阅读护照的匿名固定主题合作、每册双身份、双存档CAS、六格实际公共显示和个人凭证独立。下一轮优先NPC自主生活或具体体验摩擦。

- **v0.273.0 全局玩法导航**：参考 [Lookup Anything 名称检索](https://github.com/Pathoschild/StardewMods/blob/develop/LookupAnything/docs/README.md) 与 [Godot 键盘/控制器焦点](https://docs.godotengine.org/en/4.4/tutorials/ui/gui_navigation.html)，原创47项玩法索引、关键词/多词查询与原卡定位、共享/个人可用性、周期同步焦点恢复，不引入依赖或改变游戏行为。下一轮优先居民自主真实生活或不同地图互动。

- **v0.274.0 居民友情纪事**：参考 [Generative Agents 事件与聊天记忆分离](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/associative_memory.py) 与 [AI Town 历史与共享引擎](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创对真正完成的NPC双向会话写入有界原文和双方好感前后值，权威共享视图独立于个人日志，旧档不虚构；28日原世界状态逐节拍对照一致。下一轮优先不同居民自主实际活动或可玩地图互动。

- **v0.275.0 友情纪事精准回忆**：参考 [Generative Agents 的经历检索](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/retrieve.py) 与 [AI Town 会话记忆检索](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创本人/对方/日期/编号交集检索、保留档案真实引用、无证据不调用模型以及原纪事准备问题入口，规则与模型严格共享限定证据，不扩充预算。下一轮优先不同实体互动或NPC自主行为。

- **v0.276.0 云朵咖啡馆午后故事桌**：参考 [AI Town 会话与权威世界](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [Generative Agents 人物对话](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/persona.py)，原创在现有自然会话中讲述三篇明确虚构的微型童话，保留真实天气及优先话题，完整双向发言与会话结束才归档。14游戏日自然对照原居民行为与事件序列一致，真实浏览器验收现场、结束、共享与私档隔离。下一轮优先不同实际互动或地图玩法。

- **v0.277.0 双站灯语异地联机**：参考 [Colyseus 权威状态同步](https://docs.colyseus.io/state) 与 [boardgame.io 玩家视图](https://github.com/boardgameio/boardgame.io/blob/main/docs/documentation/secret-state.md)，原创两个远距地标同时实地在场、固定三符号逆序回读、真实双位置和共享CAS、120秒登记及匿名心跳召集。双合成身份浏览器验证实际步行、错误/正确选择、共享完成和个人隔离。下一轮优先真实居民活动或独立地图探索。

- **v0.278.0 三处河岸水漂挑战**：参考 [Godot TileSets 格网与地形](https://docs.godotengine.org/en/stable/tutorials/2d/using_tilesets.html)，原创固定河岸实地站点、简化离散水漂小游戏（不模拟真实投掷物理），服务端沿既有河段验证格网、最佳成绩与编号水花可视化；三个河段不同策略、个人记录隔离与零模型。实际浏览器三站完成并验证地图轨迹与私人档。下一轮优先真实居民自主活动与需求，不继续重复地图打分挑战。

- **v0.279.0 居民随身简餐**：参考 [Agora 自主需求与饮食](https://github.com/nicolagheza/Agora) 和 [Generative Agents 日程及生活需求](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/memory_structures/scratch.py)，原创用现有每日家庭简餐做可选实际打包与条件食用，不增食物、不改变原有每日上限，缓解远离主要面包供应的三位居民严重饥饿。14游戏日对照饱腹归零时段208→193、低饱腹681→640，44份家庭餐及42次职业完成保持。后续优先真实远郊居民的邻里社交需要。

- **v0.280.0 月湾邻里午休续谈**：参考 [AI Town 真实接近与会话](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [Agora 社交需求](https://github.com/nicolagheza/Agora)，原创对已发生的码头真实问候，在满足空闲、低社交和实际同场时只延续一次30分钟短谈，补充15而非重复完整会话收益。14日自然对照双方归零社交603→513，低社交时段不变，双人28及全镇133次职业完成相同；与随身简餐共同开启归零时段483、无重复家庭餐。后续优先不同居民自主行为或有实际参与的地图活动。

- **v0.281.0 居民观察镜头可见性**：参考 [Godot Camera2D](https://docs.godotengine.org/en/4.5/classes/class_camera2d.html) 的目标镜头与真实屏幕区分，以及 [MDN scrollIntoView](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView) 的可见性原则，原创针对实际画布而非包含大量卡片的旧容器进行最小范围滚动，双栏独立左栏、整页显式观察才跳回游戏现场；新增就近「返回旅人」。复现旧画布部分在屏幕外，实测新版日程、居民定位、真实会话及整页档案均可完整观察且不移动玩家。下一轮优先地图场景真实变化或不同居民实际活动。

- **v0.282.0 四处动态水景**：参考 [Godot TileSets 动画图块](https://docs.godotengine.org/en/stable/tutorials/2d/using_tilesets.html) 与 [CanvasItem 时间及纹理像素](https://docs.godotengine.org/en/stable/tutorials/shaders/shader_reference/canvas_item_shader.html)，原创 Canvas 像素水域流光，依据最终底图颜色预留完整动画包络，仅当前镜头可见水域渲染，天气/减少动态偏好和本地开关，保留真实桥船和寻路。晴雨实景浏览器与四季离线像素测试通过；下一轮优先不同居民实际自主行为或玩家在既有小镇地标有意义的互动。

- **v0.283.0 私人小屋家具直接调整**：参考 [Godot Control 可访问选择与放置](https://docs.godotengine.org/en/stable/classes/class_control.html?highlight=drop) 和 [Luanti Inventory API 概念](https://rubenwardy.com/minetest_modding_book/en/items/inventories.html)，原创键盘/触屏均可两次点击的格子选择、明确移动或交换、服务端同修订校验源/目标，避免满箱和有鱼的水景缸无法换位置。真实物品、金币、家具计数、收据和世界隔离保留。浏览器已验证有效交换、空格移动、取消、跨世界、重新取物及位置禁用，后续优先新的真实 NPC 自主活动。

- **v0.284.0 星灯街角清洁**：参考 [AI Town 路径与真实模拟节拍](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 及 [Generative Agents 格网执行与环境事件](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/reverie.py)，原创四个实际街角纸片格、居民已有路径微步拾取、可共同维护的共享清洁牌和匿名旅人贡献。不增加任务奖励或推断到访，14日31次自然清洁且原生活/需求/133次职业完全不变。下一轮优先另一类原创的自主生活或玩家参与，不重复清洁计数。

- **v0.285.0 农田自然接雨**：参考 [Bloomrise 雨天农事](https://github.com/Ellemire/Bloomrise) 与 [AgriSim 动态天气灌溉](https://github.com/ArshVermaGit/AgriSim)，原创从权威游戏日历、播种时点和实际完整降雨节拍派生私田成熟，避免为每个离线玩家写库，保留一次加速与实习证据、旧档产量。不把预报当成实际发生。真实浏览器雨水萝卜提前30分钟成熟、亲手星莓仍计入实习、另一旅人空田。下一轮优先不同自主居民生活或新的实际多人互动。


- **v0.286.0 星灯邮袋接力**：参考 [Colyseus 权威状态同步](https://docs.colyseus.io/state) 与 [开放源码2D多人赛车的实际检查点](https://github.com/TomDotScott/CPP-Top-Down-Racer)，原创三站分段邮路、两位旅人实际当面交袋、原子位置/在线校验、阶段令牌及匿名个人纪念。双模拟身份浏览器实际领取、走路、现场交接、继续走路、送达并同号确认；未完成、超时与私人世界隔离。下一轮优先不同居民真实自主生活，不重复多人接力。


- **v0.287.0 居民池畔小憩**：参考 [Generative Agents 的空间物体与行动执行](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/persona.py) 及 [Agora 实际休息与能量需求](https://github.com/nicolagheza/Agora)，原创已有花园→实体长椅五格自主短路、严格生活优先与实际连续坐下后的体力恢复。14日对照两次自然小憩、133次职业及低体力/饱腹/社交指标保持。浏览器真看到蓝团走到长椅、坐姿、61→75和回归花园。后续优先其他真实自主生活或长期可游玩任务，不重复长椅。


- **v0.288.0 邮袋实时召集与玩法发现**：参考 [Colyseus 实时大厅可用性](https://docs.colyseus.io/matchmaker/lobby) 与 [AI Town 真实位置/事务](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创利用既有轻量心跳匿名提示真实在场的交袋请求、保守过期与只打开卡片。真实浏览器发现旧DOM按钮因每次刷新重建导致无法稳定打开，原位更新后复验成功；离开、返回、接袋和送达均正确。补齐邮袋与居民小憩两个玩法导航入口（54项），保护既有邮局排序和个人档隔离。后续优先不同真实玩法或居民自主生活，避免再重复导航。


- **v0.289.0 居民果园星莓简食**：参考 [Agora 自主需求与实际交易](https://github.com/nicolagheza/Agora) 及 [popsim 守恒账本](https://github.com/morriartie/population_simulator)，原创共享既有果园库存与自主购买每日限额、保证面包坊原料、饥饿居民实际到访后消耗食品和内部转移资金。14日对照绘溪3次，饱腹归零209→154，职业133、面包成交57及供货14保持；真实浏览器交易、用餐视觉、账本和规则记忆同一凭证。下一轮优先不同玩家可玩内容或其他居民真实活动，不反复叠加餐食。


- **v0.290**：同日实地双潮相测绘，安全岸道潮尺固定坐标、权威潮汐切换，收齐后在码头实际提交，独立纪念和一次8星币；实际浏览器完成低潮→高潮→码头、私人档隔离与共享档持久化。借鉴 [jdungeon 任务链与日志](https://github.com/jonathaneeckhout/jdungeon/blob/main/docs/gameplay/quests.md) 和 [Firelight 权威时钟与地图任务记录](https://github.com/MoonlightByte/firelight/blob/main/docs/LIVE_STATE.md) 的组织思路，原生实现。


- **v0.291**：参考 [Luanti Petz 的旅伴跟随与停留指令](https://github.com/toddllm/petz) 和 [Minetest Emote 的明确位置姿态](https://github.com/minetest-mods/emote)，原创星羽雀两个固定停栖点与独立召回点、确认动作和证据、真实像素呈现与个人纪念。实测完整两处、共享与个人隔离，0 API。


- **v0.292**：参考 [FSM-CitySim 需求状态与持续行为](https://github.com/NicolasCalafiore/FSM-CitySim) 和 [Crittermoor 的居民需求/状态检查](https://github.com/cskwork/crittermoor)，原创将旧持续上涨心情改为现有需求的缓慢游戏内读数、滚动8次权威结算与规则聊天解释；自然14日逐节拍除心情字段外状态完全一致，实测真实用餐后心情恢复及两世界隔离。


- **v0.293**：参考 [Generative Agents 检索模块](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/retrieve.py) 和 [AI Town 记忆架构](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创同一对话证据选择的只读检索预览、事件来源/时间/范围和无证据说明、世界及角色请求代际隔离。浏览器实测私人任务、公共实际抵达、未知拒绝与存档隔离，0 API。不改变既有检索排序、模型提示或生活逻辑。


- **v0.294**：参考 [Luanti Personal Log 的位置与私人记录](https://github.com/minetest-mods/personal_log) 和 [FLARE 的探索地图图层](https://github.com/flareteam/flare-game/discussions/991)，原创权威合法移动位图、七区覆盖率与可关闭地图叠加。保留旧世界及不同玩家隔离，实际键盘/自动步行、桥带覆盖和刷新已实测；0 API。


- **v0.295**：参考 [Generative Agents 真实附近感知](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/perceive.py) 和 [AI Town 状态与角色活动分离](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创三人实际同场观战候选、两端/完整微步与成功棋局证据、观战而非参赛的记忆及地图标记。14日实际5份观战，原工作、用餐、社交、解谜及每个模拟节拍的运动/需求保持，API0。

- **v0.296**：参考 [Archipelago 的 Stardew Valley 博物馆收藏设计](https://github.com/ArchipelagoMW/Archipelago/blob/main/worlds/stardew_valley/docs/en_Stardew%20Valley.md) 与 [Colyseus 权威多人状态](https://github.com/colyseus/colyseus)，原创两位旅人凭独立实地观测依次共绘四季星图。8个公共槽位、SVG展板、私密凭证及原子提交；双模拟身份浏览器实地完成春铃，个人档隔离，API0。

- **v0.297**：参考 [AI Town 的实际位置更新及引擎存档](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [Generative Agents 的历史模拟回放](https://github.com/joonspk-research/generative_agents)，原创七日NPC真实路径格数与半小时色带。旧档缺失不补写、午夜边界、实况与免费问答一致，历史展开不因节拍更新消失，API0。

- **v0.298**：参考 [Sorting Office 的按准确率分拣玩法](https://github.com/rvenning/sorting-office) 和 [Archipelago 的 Stardew Valley 每日委托设计](https://github.com/ArchipelagoMW/Archipelago/blob/main/worlds/stardew_valley/docs/en_Stardew%20Valley.md)，原创星光邮局四封虚构练习信、六个地标投递格、无计时可重试、每日个人4/6星币与原子奖励。浏览器实地完成并核对私档，API0。

- **v0.299**：参考 [Generative Agents 的近处感知与记忆](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/perceive.py) 和 [AI Town 世界状态与居民逻辑分离](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创共绘展板完成及夜铃本人独立星谱的双证据注记。两段实际研读分开，居民不冒充参与者；双模拟旅人完成春铃后自然产生夜铃 #135，免费聊天和记忆检索一致，API0。

- **v0.300**：参考 [Forien Quest Log 的任务与追踪入口](https://github.com/Forien/foundryvtt-forien-quest-log) 及 [Archipelago Stardew Valley Tracker 的可用地点提示](https://github.com/ArchipelagoMW/Archipelago/blob/main/worlds/stardew_valley/docs/setup_en.md)，原创基于本存档的今日可玩清单，单BFS真实合法距离、短程优先、可展开8项以上、一键前往并定位现有玩法。实际池塘观察和委托状态更新、独立存档验证，API0。


- **v0.301**：参考 [AI Town 真实位置更新与历史回放](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [Generative Agents 的附近空间感知](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/perceive.py)，原创地标合法3格范围的真实微步出入和连续停留时长下界；历史与当前观察分离、不写入存档，实际广场与咖啡馆浏览器验证、两世界隔离、API0。


- **v0.302**：参考 [AI Town 的明确交谈邀请与距离状态](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 和 [近处交谈及冷却](https://github.com/a16z-infra/ai-town/blob/main/convex/constants.ts)，原创近期真实居民问候的单次私人挥手回应与可核验双向简短聊天，不强制改变日程、好感或需求；本地实际步行和交互、共享与个人隔离验证，API0。


- **v0.303**：参考 [FLARE 的配方原料与背包堆叠约束](https://github.com/flareteam/flare-engine/wiki/Attribute-Reference)，原创彩云画室的双花手作礼物，连接已有种植与育种、手作、居民礼物偏好及长期图鉴；服务端校验真实消耗、同场合法道路与并发，同一场景浏览器实际完成制作和赠礼，0 API。


- **v0.304**：参考 [AI Town 既有会话及持久记忆注入](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创夜铃基于真正独立星谱的自然邻里讲述、听者非亲历凭证和精准免费证据检索；28日自然4/4，未开放0，逐居民实际位置与需求等原状态一致；浏览器实地开放并验证规则会话、个人档隔离，0 API。


- **v0.305**：参考 [AI Town 共享世界与权威输入](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创两旅人不同实物贡献共建彩云画室的月铃花台，原子私人扣物和匿名公共进度、永久像素实体，双模拟身份实际走路并完成、两世界独立，0 API。


- **v0.306**：参考 [AI Town 的真实位置和角色工作/生活状态](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创共享花台真实完工后绘溪只在原闲暇时段自主留画室配色、完整实际半小时才登记证据。14日对照原职业133、社交140数量保持，后续用餐和需求时序可能变化，浏览器实际12:30→13:00写生→13:30恢复行程、检索及存档隔离，0 API。

- **v0.307**：参考 [AI Town 的分离道路、角色和事件状态的 tick 架构](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，调整新自主采购/面包坊无预约饥饿竞争的真实饱腹排序，保持已开始的采购、库存与路线限制，并在居民档案展示实际意图与成交前后证据。14日自然样本指标不变，专项双候选实际步行、交易与隔离通过。

- **v0.308**：参考 [Gone Fishing 的保留/放流选择](https://github.com/austindflatt/gone-fishing) 与 [Canvas Fishing 的抛竿、咬钩、鱼种图鉴分阶段设计](https://github.com/forinda/canvas-games/blob/main/tutorials/48-fishing/README.md)，原创五鱼放流私人手册，实际新合法抛竿与原钓点放流双凭证，不增加普通鱼类图鉴或资源。浏览器实走抛竿、等待、放流、跨档验证。

- **v0.309**：参考 [TopDown Leaves 的轻量俯视落叶动画](https://github.com/FoxyOfJungle/TopDown_Leaves) 与 [Godot 2D 粒子视觉设计](https://docs.godotengine.org/en/stable/classes/class_gpuparticles2d.html)，原创像素微风层；底图草色安全区域、按季节天气昼夜显示、按视口裁切、低动态及独立开关，实际浏览器验证开关/持续移动。

- **v0.310**：参考 [RPGAtlas 多人预设短句与表情模式](https://github.com/DriftwoodGaming/RPGAtlas/blob/main/wiki/Making-Your-Game-Multiplayer.md) 和 [openQ4 快捷聊天](https://github.com/DarkMatter-Productions/openQ4/blob/main/docs/user/multiplayer-chat.md)，原创三条友善快捷短句及可点真实发言者气泡，独立于公共聊天流。双模拟身份浏览器实际短句、路线、主动会合及隔离通过。

- **v0.311**：参考 [AI Town 的真实位置与当前寻路状态](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，新增全镇在途路线图层与具体目的地、来源、剩余合法格数，连接已有观察镜头。真实自然节拍中路线缩短、实际抵达后撤下、独立档及玩家坐标不变。

- **v0.312**：参考 [Minetest Awards 独立成就触发](https://github.com/asuna-mt/awards) 和 [PlayniteAchievements 自选陈列](https://github.com/justin-delano/PlayniteAchievements)，新增现有三项真实任务纪念的私人小屋展示入口，不改变成就或资源；原三格家具、旧记录保留。浏览器实际回屋并陈列三款、跨档和刷新验证。

- **v0.313**：参考 [Generative Agents 的空间感知](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/perceive.py) 与 [AI Town 权威移动状态](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创橙璃三站实际街区生活调查与持久历史凭证。浏览器真实交付，现场非在途居民、空场、存档隔离及现有API额度验证。

- **v0.314**：参考 [AI Town 的权威 tick 移动](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，扩展严重饥饿居民的有限长返家行程，实际逐段走路、每步复验、不重复简餐，用餐证据与在途区分。默认14日比较工作/社交/饥饿计数保持，目标长途测试11格真实抵达后5→65；因生活约束取消测试通过。

- **v0.315**：参考 [W3C 键盘焦点持久性](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#discernibleandpredictablekeyboardfocus) 与 [AI Town 权威实时引擎](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，全镇在途路线列表使用稳定居民ID节点，真实节拍不再夺走焦点或改变旧按钮指向；抵达/关闭/切档清理，浏览器自然节拍Tab、Enter、鼠标、其他焦点及玩家坐标验证。

- **v0.316**：参考 [AI Town 权威路径与引擎节拍](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Luanti 局部市场真实库存设计](https://github.com/minetest-mods/commoditymarket)，新增果园可选的严重饥饿自主觅食路线，保留真实供货预留和日限额、在途及取消不虚构交易。实际浏览器11格步行→青禾真实售出→饱腹9→39、双档隔离与0 API；14日自然对照旧摊指标保持，目标场景改善。

- **v0.317**：参考 [Pipe Puzzle 的转动连接与流动反馈](https://github.com/GameHelix/pipe_puzzle) 和 [AI Town 的权威输入验证](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md)，原创工坊九格传动拼图，确定性每日布局、真实完整路径校验、个人进度和一次性星币、键盘与实际地图交互。128日验证可解，浏览器真实10次旋转完成及跨档隔离。

- **v1.0.0**：参考 [AI Town 共享权威引擎和呈现分离](https://github.com/a16z-infra/ai-town/blob/main/ARCHITECTURE.md) 与 [Generative Agents 空间感知](https://github.com/joonspk-research/generative_agents/blob/main/reverie/backend_server/persona/cognitive_modules/perceive.py)，重构地图优先主界面与按需上下文交互。统一原始游戏控件、响应式相机、7项底部菜单和5组设置，按实际浏览器桌面87.9%/手机87.6%画面验收，不改服务器存档或模型预算。

- **v1.1.0**：参考 [NPC 世界内获取任务和分阶段目标](https://github.com/fauxdetox/Rejects-Quest-Mod) 与 [Luanti 农作物实际生长](https://github.com/luanti-org/minetest_game/blob/master/mods/farming/init.lua)，以原有权威动作和最小个人凭证串起七项成长、农田/水岸选择、地图动态下一步、实际交易与安家、今日自由生活；不增加资源或API。桌面完整0→7、手机真实农田档6→7、跨档独立。

- **v1.1.1**：参考 [FLARE 场景商人交互](https://github.com/flareteam/flare-engine/blob/master/src/MenuVendor.cpp) 和 [Luanti 农事机制](https://github.com/luanti-org/minetest_game/blob/master/mods/farming/init.lua)，把原有农田、鱼线、集市、商店与家园从菜单连接到实际地图位置；动态附近玩法与原地标并列、F直接打开实际控制，真实步行/收竿/出售/播种/浇水及跨档验证。

- **v1.1.2**：参考 [FLARE 开源游戏地图表现](https://github.com/flareteam/flare-game) 和 [Luanti 场景材质](https://github.com/luanti-org/minetest_game/tree/master/mods/default)，原创10种建筑职业图像招牌、屋瓦墙体与冬季雪檐、屋顶中文标签，实现春日近景、全景、冬夜及原移动服务浏览器验证；未复制资产或改变碰撞。

- **v1.1.3**：参考 [Tiled 地形集合与自动拼接](https://doc.mapeditor.org/en/stable/manual/terrain/) 与 [Godot TileMap 地形连接](https://docs.godotengine.org/en/latest/tutorials/2d/using_tilemaps.html)，原创广场大石板、商业街砖石、林间砂砾和季节路肩，保留原可通行性/水面/桥梁及玩法；春日全镇、近景、实际跨桥行走通过。

- **v1.1.4**：参考 [Godot TileSet 相邻角/边地形](https://docs.godotengine.org/en/stable/tutorials/2d/using_tilesets.html)，原创连续星海池塘、浅深水层、岸石芦苇、季节睡莲，保护原23地点和5桥通行、真实钓鱼与水面像素掩膜；浏览器实际绕水、碰撞、抛竿、等待和鱼获通过。

- **v1.1.5**：参考 [Phaser Camera](https://docs.phaser.io/api-documentation/class/cameras-scene2d-camera) 和 [Godot Camera2D](https://docs.godotengine.org/en/4.0/classes/class_camera2d.html) 镜头缩放，游戏主地图三档跟随视距、Z键、手机独立按钮；真实桌面三档、持续走路、刷新与手机画布390×739布局验证。

- **v1.1.6**：参考 [Godot 视口与画布坐标转换](https://docs.godotengine.org/en/stable/tutorials/2d/2d_transforms.html)，任务方向与目标是否在视野内分离，直接从原合法导航第一格取方向与剩余步数，保留地图金色路径；手机与桌面真实绕池、视野外、到达清除验证。

- **v1.1.7**：参考 [Luanti 开源树种与自然材质](https://github.com/luanti-org/minetest_game/blob/master/mods/default/nodes.lua) 的地区辨识思路，原创东境松树、银杏公园和阔叶树季节像素轮廓；共享春日森林实际到达盖章、个人秋季样本银杏近景、独立存档切换验证，未复制素材。

- **v1.1.8**：参考 [Luanti Farming 农作物阶段](https://github.com/luanti-org/minetest_game/wiki/Farming)，原创4种作物与播种/发芽/长叶/成熟像素、湿土水滴，完全映射原 cropView；实际种植收获星莓与日光萝卜，保留真实游戏时钟、经济、产量及存档隔离。

- **v1.1.9**：参考 [Lookup Anything 的实时作物状态](https://github.com/vizv/LookupAnything)，独立双田地图简明状态牌、成熟高亮、真实剩余时间，避免长字截断；真实双田种植、开垦、浇水、收获和切档通过。为地图直接农务准备可读状态。
