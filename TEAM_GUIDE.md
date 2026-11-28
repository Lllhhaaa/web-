# SZU Pulse · 荔园脉动 — 团队协作分工与模块开发指南

> 课程：《基于Web的编程》（Basker George）期末大作业 · 题目一（校园生活交友平台）  
> 技术栈：纯原生 `HTML5 + CSS3 + ES6 JavaScript`（零框架依赖、无需打包构建）

---

## 一、怎么直接运行项目？

1. 直接双击根目录下的 **`index.html`** 用 Chrome / Edge 即可打开运行（全项目未依赖 `fetch` 或 ES Module，离线与 `file:///` 协议均无 CORS 报错）。
2. 或者在 VS Code 中安装 **Live Server** 插件，右键 `index.html` → `Open with Live Server`。
3. 所有数据自动保存在浏览器 `localStorage` 中，刷新页面不丢失；左侧栏底部提供了 **「一键切换演示账号」** 和 **「Reset Demo Data」** 按钮，调试非常方便。

### 内置演示账号
| 角色 | 学号 / 账号 | 密码 | 说明 |
| :--- | :--- | :--- | :--- |
| 学生（默认主力号） | `2024150185` | `Szu@2026` | Alex Lin，已有动态、关注关系、收藏与示例私信/签到 |
| 学生 | `2024150102` | `Szu@2026` | Maya Chen，活跃发帖同学 |
| 违规演示账号 | `2024150999` | `Szu@2026` | AdPromo_Test99，专用于答辩演示管理员「封禁用户 / 重置资料」 |
| **系统管理员** | `admin` | `Admin@2026` | 登录后左侧栏出现 **Admin Console（管理员控制台）** |

---

## 二、团队分工与文件归属（互不冲突）

为了让每个人既有清晰可独立讲解的前端模块，又不会改坏主流程代码，项目已按模块彻底拆分文件：

| 成员 | 负责模块 | 专属文件（只改自己的文件即可） | 状态 |
| :--- | :--- | :--- | :--- |
| **组长** | 整体架构、数据层、游客首页与热门推荐、用户/管理员系统、图文动态发布/编辑/详情/评论、关注与全站双流、双语(EN/中文)与夜间模式 | `index.html`, `css/main.css`, `css/theme.css`, `js/i18n.js`, `js/seed-data.js`, `js/store.js`, `js/app.js` | 已完成 ✅ |
| **队友 A** | **私信聊天与消息通知中心**（通知筛选、一键已读、双栏私信会话、新建聊天、表情发送与样式美化） | `js/modules/messages.js`<br>`css/messages.css` | 脚手架已接通，待完成 TODO 1–5 |
| **队友 B** | **每日打卡签到与校园成就墙**（防重复签到、连续天数算法、月历矩阵、每日心情语录、徽章与积分榜） | `js/modules/checkin.js`<br>`css/checkin.css` | 脚手架已接通，待完成 TODO 1–5 |

> 💡 **合作贴士**：两位队友只需要修改自己对应的 `.js` 和 `.css` 这两个文件，通过下面封装好的 `window.SZUPulseAPI` 读写数据，**不需要动 `app.js` 或 `store.js`**，合并代码零冲突！  
> 另外，完成后记得把页面顶部蓝色的 `.module-todo-banner` 提示条删掉，答辩时就是一套完整的成品界面。

---

## 三、队友 A 任务清单（私信聊天与消息通知中心）

**编辑文件**：`js/modules/messages.js`、`css/messages.css`

入口已经接好：顶部栏铃铛红点、左侧栏 **Messages**、以及他人主页上的 **Message** 按钮都会直接跳转到你的模块。请完成以下 5 项功能：

1. **TODO 1 — 通知分类筛选与一键已读**：
   - 点击 `All / Unread / Likes / Comments / Follows` 标签过滤通知列表。
   - 点击 **Mark all read** 按钮，调用 `SZUPulseAPI.markAllNotificationsRead(me.id)` 并刷新界面与顶栏红点。
2. **TODO 2 — 私信实时发送与滚动**：
   - 监听 `#msgSendForm` 提交事件，调用 `SZUPulseAPI.sendMessage(peerId, text)` 保存消息，重新渲染气泡列表并自动滚动到底部。
   - （加分项）发送后 `setTimeout` 800ms 模拟对方自动回复一句有趣的深大校园回复！
3. **TODO 3 — 发起新聊天（New Chat）与搜索会话**：
   - 点击 `+ New` 按钮弹出同学列表（调用 `SZUPulseAPI.getAllUsers()`），选定任意同学即可开启新私信窗口。
   - 在左侧会话栏顶部增加按昵称过滤会话的搜索框。
4. **TODO 4 — 快捷表情栏 & 删除/撤回消息**：
   - 在输入框上方加一排快捷 Emoji（可复用 `window.SZUSeed.QUICK_EMOJIS`）。
   - 给自己发出的消息气泡加“撤回/删除”按钮。
5. **TODO 5 — 视觉与动效打磨（`css/messages.css`）**：
   - 优化聊天气泡入场动画、未读红点呼吸动效、以及手机端窄屏切换会话列表/聊天窗的响应式体验。

---

## 四、队友 B 任务清单（每日打卡签到与校园成就墙）

**编辑文件**：`js/modules/checkin.js`、`css/checkin.css`

入口已经接好：右侧栏顶部有一个你的专属 **Daily Check-in 卡片**（`renderSidebarWidget`），左侧栏 **Check-in** 会打开你的完整页面（`renderPage`）。请完成以下 5 项功能：

1. **TODO 1 — 每日签到逻辑与防重复打卡**：
   - 点击 **Check In Today** 时，检查 `data.dates` 是否已含今日日期（`YYYY-MM-DD`）。
   - 若未签到：写入今日日期、积分 `+10`（若刚好连续满 7 天额外奖励 `+20`），调用 `SZUPulseAPI.saveCheckinData(me.id, data)` 持久化，弹出成功 Toast（可加个简单的 CSS 彩带/粒子庆祝动效）。
2. **TODO 2 — 真实连续签到天数（Streak）算法**：
   - 替换目前的 `getStarterStreak`，编写 `calculateStreak(dates)`：从今天（或昨天）起逐日往前检查连续天数，准确统计当前连续打卡天数和历史最长连续记录。
3. **TODO 3 — 升级为完整当月签到日历矩阵**：
   - 根据当前年月计算本月天数和 1 号是星期几，渲染 `Sun–Sat` 7 列完整月历网格；标出已签到日期、今日高亮框和本月出勤率百分比进度条。
4. **TODO 4 — 今日校园心情打卡 + 每日校园语录**：
   - 点击心情标签（如 `☕ Grinding in Library`）存入 `data.moods[today]` 并持久化显示选中态；签到后展示一张随机的 SZU 每日励志/趣味语录卡片。
5. **TODO 5 — 成就徽章动态解锁 + 全校签到积分榜**：
   - 遍历 `SZUPulseAPI.getAllUsers()`，读取每个学生的 `getCheckinData(u.id).points` 排序，渲染一个 **Campus Streak Leaderboard（校园全勤榜）**，支持点击上榜同学头像跳转 TA 的个人主页！

---

## 五、公共接口速查（`window.SZUPulseAPI` & `window.SZUUI`）

```javascript
// 1. 数据与交互接口 (window.SZUPulseAPI)
const me = SZUPulseAPI.getCurrentUser();           // 当前登录用户对象（游客返回 null）
const users = SZUPulseAPI.getAllUsers();           // 所有未封禁用户数组
const user = SZUPulseAPI.getUserById(userId);      // 按 ID 查找用户

// 通知 & 私信（队友 A）
const notifs = SZUPulseAPI.getNotifications(me.id);
SZUPulseAPI.markNotificationRead(notifId);
SZUPulseAPI.markAllNotificationsRead(me.id);
const threads = SZUPulseAPI.getThreads(me.id);
SZUPulseAPI.sendMessage(peerUserId, "Hello!");

// 签到数据（队友 B）
const checkin = SZUPulseAPI.getCheckinData(me.id); // { dates: ["2026-11-28"], points: 20, moods: {} }
SZUPulseAPI.saveCheckinData(me.id, checkin);

// 跳转与反馈
SZUPulseAPI.toast("操作成功！", "success");         // "success" | "info" | "error"
SZUPulseAPI.openAuth();                            // 弹出登录窗
SZUPulseAPI.openProfile(userId);                   // 跳转到指定同学主页
SZUPulseAPI.openPost(postId);                      // 打开指定动态详情弹窗

// 2. UI 复用工具 (window.SZUUI)
SZUUI.escapeHtml(text);                            // XSS 防护转义，渲染用户输入必用！
SZUUI.renderAvatar(user, "avatar-sm");             // 生成统一风格头像 HTML
SZUUI.formatRelativeTime(timestamp);               // 格式化为 "5m ago" / "5 分钟前"
SZUUI.renderAll();                                 // 触发全局 UI 同步刷新
```

---

## 六、设计报告（6–8 页，30 分）撰写对应建议

* **整体分析与平台设计（5 分）**：由组长汇总项目目标、4 大核心 + 2 大扩展模块架构图、`localStorage` 数据结构与 `SZUPulseAPI` 模块解耦设计。
* **个人模块设计与实现（20 分，每人独立写自己那一块！）**：
  * **组长**：游客权限隔离、学号正则校验与密码强度、Canvas 本地图片压缩上传、动态热度公式 `computeHotScore`、关注流过滤与管理员封禁/重置逻辑、EN/中文与日夜间主题变量切换。
  * **队友 A**：通知事件订阅机制、双栏会话 CSS Grid 响应式布局、聊天气泡组件与私信持久化、XSS 转义安全处理与未读红点同步。
  * **队友 B**：日期字符串连续性 Streak 算法、月历网格 DOM 动态生成、徽章解锁规则引擎与跨用户积分榜排序、侧边栏+主视图双挂载组件设计。
* **项目总结与反思（5 分）**：前后端分离思路、纯前端本地存储配额优化（Canvas 压缩）及团队模块化协作体会。

---

## 七、课堂演示（5 分钟高分走查脚本 · 面向 Basker George）

1. **Guest Mode（游客模式，30s）**：默认打开即为英文界面 + 实时校园动态跑马灯；展示可浏览公开动态与详情，点击点赞/评论/发帖弹出登录拦截提示。
2. **Student Sign Up & Login（用户系统，60s）**：点击 Sign Up 展示 10 位学号格式校验报错、密码强度条、选头像与兴趣标签完成注册；再演示 Forgot Password 模拟验证码找回、Remember Me 与密码可见切换。
3. **Publish & Live Trending（动态发布与自动热榜，60s）**：登录发一条带上传图片与 `#Coding` 标签的新动态，展示 `NEW` 动态标记出现、点开详情发带 Emoji 的评论、连续点赞观察右侧 **Trending on Campus** 实时变动。
4. **Social & Profile（互动与主页，45s）**：点击他人头像进入 TA 的主页（访问量 +1、查看相册墙），点击 Follow 后回到首页切换 **All Campus ↔ Following** 视图。
5. **Admin Console（管理员后台，45s）**：一键切入 `admin` 账号，演示封禁 `AdPromo_Test99` 并重置其违规资料，退出后再尝试用该账号登录展示“已被封禁”拦截提示。
6. **Teammate A & B Showcase + Bilingual / Dark Mode（60s）**：两位队友依次演示私信通知中心与每日打卡成就墙，最后顺手点击顶部 `中 / EN` 切换和 `🌙` 夜间模式收尾！
