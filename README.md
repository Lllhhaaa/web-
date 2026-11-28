# SZU Pulse · 荔园脉动

A pure **HTML5 + CSS3 + ES6 JavaScript** campus social platform designed for Shenzhen University (*Web Programming* final group project — Topic 1). Zero build tools, zero external CDN dependencies, works offline and on GitHub Pages.

- **Live Demo (GitHub Pages)**: `https://ddycrm.github.io/web-/` *(enable GitHub Pages from `main` / root)*
- **Team Onboarding & Detailed Task Specs**: See [TEAM_GUIDE.md](./TEAM_GUIDE.md)

---

## Core Features Implemented

- **Guest Mode & Campus Feed**: Public moment stream, live campus marquee ticker, auto-ranked **Trending on Campus**, topic chips, real-time search, and strict guest interaction guards.
- **User & Admin System**: 10-digit SZU Student ID registration with validation & password strength meter, avatar presets/upload, interest tags, Login (*Remember Me*, password visibility toggle, *Forgot Password* simulated verification flow), Profile + Photo Wall + Profile Views, and **Admin Moderation Console** (*Ban/Unban*, *Reset Profile*, post pinning/deletion, audit logs).
- **Rich Moments & Social Graph**: Publish/edit/delete moments with local image upload (HTML5 Canvas compression) or image URLs, visibility controls (*Public / Followers Only / Private*), lightbox preview, emoji & image comments, Follow/Unfollow, and *All Campus ↔ Following* dual feed views.
- **Bilingual & Theme Polish**: Default English UI with 1-click **EN ↔ 中文** toggle and **Light ↔ Dark Mode**.

---

## Teammate PR Workflow（两位队友协作提 PR 流程）

为了保证互不冲突，核心模块与两位队友的模块已彻底按文件隔离，每人只改自己名下的 2 个文件即可（详细任务见 [TEAM_GUIDE.md](./TEAM_GUIDE.md)）：

| 成员 | 负责模块 | 专属分支名建议 | 只修改这两个文件 |
| :--- | :--- | :--- | :--- |
| **队友 A** | 私信聊天与消息通知中心 | `feat/messages` | `js/modules/messages.js`、`css/messages.css` |
| **队友 B** | 每日打卡签到与校园成就墙 | `feat/checkin` | `js/modules/checkin.js`、`css/checkin.css` |

### 提 PR 的 5 步命令
```bash
# 1. 克隆仓库（或 Fork 后克隆自己的仓库）
git clone https://github.com/ddycrm/web-.git
cd web-

# 2. 创建自己的功能分支（队友 A 用 feat/messages，队友 B 用 feat/checkin）
git checkout -b feat/messages

# 3. 双击 index.html 边改边在浏览器刷新预览，完成自己文件里的 TODO 1–5
#    完成后记得删掉页面顶部蓝色的 .module-todo-banner 提示条

# 4. 提交并推送分支
git add js/modules/messages.js css/messages.css
git commit -m "feat: implement messages and notifications module"
git push -u origin feat/messages

# 5. 打开 GitHub 仓库页面点击 "Compare & pull request" 向 main 发起 PR！
```
