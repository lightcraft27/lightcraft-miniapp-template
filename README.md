# 轻舟待办 · lightcraft-miniapp-template

> 微信小程序原生开发模板 — Todo 进阶版（分类 / 优先级 / 截止日期 / 归档 / 统计 / 夜间模式）+ CI 上传预览 + 成员管理一站式集成。

[![GitHub Stars](https://img.shields.io/github/stars/lightcraft27/lightcraft-miniapp-template?style=social)](https://github.com/lightcraft27/lightcraft-miniapp-template/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/lightcraft27/lightcraft-miniapp-template?style=social)](https://github.com/lightcraft27/lightcraft-miniapp-template/network/members)
[![License](https://img.shields.io/badge/license-MIT-blue)](#)

> 🌟 **如果这个模板帮你节省了时间，请点个 [Star](https://github.com/lightcraft27/lightcraft-miniapp-template) 支持一下，这是开源作者最大的动力。**

## ✨ 特性

- **📋 完整 Todo 功能**：分类（5种）/ 优先级（3级）/ 截止日期 / 已完成归档 / 数据统计 / 夜间模式
- **🎨 轻舟蓝设计系统**：CSS 变量驱动的主题切换，明暗模式无缝
- **⚙️ CI 集成**：`miniprogram-ci` 上传/预览/SourceMap，`miniprogram-mp-ci` 成员管理
- **🔒 凭证安全**：私钥被 `.gitignore` 忽略，可直接 `git push` 不会泄密

---

## 📁 目录结构

```
lightcraft-miniapp-template/
├── miniprogram/                 ← 小程序代码根目录
│   ├── app.js                   ← 全局入口
│   ├── app.json                 ← 全局配置（页面/tabBar）
│   ├── app.wxss                 ← 全局样式（设计令牌）
│   ├── project.config.json      ← 项目配置（含 appid）
│   ├── sitemap.json
│   ├── pages/
│   │   ├── index/               ← 待办列表（首页）
│   │   ├── add/                 ← 添加/编辑待办
│   │   ├── stats/               ← 数据统计
│   │   ├── archive/             ← 归档管理
│   │   └── settings/            ← 设置（夜间模式/清空数据）
│   ├── utils/
│   │   ├── store.js             ← Todo 数据层（基于 wx.storage）
│   │   ├── theme.js             ← 主题管理
│   │   ├── format.js            ← 时间格式化
│   │   └── page-mixin.js        ← 页面 Mixin（自动注入主题）
│   └── images/                  ← tabBar 图标等
│
├── scripts/
│   ├── ci.js                    ← 上传 / 预览 / SourceMap
│   ├── mp-ci.js                 ← 成员管理
│   └── gen-icons.py             ← 生成 tabBar 图标（Pillow）
│
├── keys/                        ← 上传私钥目录
│   ├── README.md                ← 获取私钥说明
│   ├── private.example.key      ← 占位（提交 git）
│   └── private.wxXXX.key        ← 真实私钥（.gitignore 忽略）
│
├── package.json
├── .gitignore                   ← 已配置好凭证忽略
└── README.md                    ← 本文件
```

---

## 🚀 快速开始

### 1. 安装依赖

```bash
cd lightcraft-miniapp-template
npm install
```

### 2. 配置凭证

凭证已经预填好（基于「轻舟测量计算工具」账号）：

| 项 | 值 |
|---|---|
| AppID | `wx3971fd454674f8b5` |
| 原始 ID | `gh_9576f9742760` |
| 私钥 | `keys/private.wx3971fd454674f8b5.key` ✅ 已复制 |

> ⚠️ 上面的 AppID 写在 `miniprogram/project.config.json` 里。
> 如果换其他小程序账号，改 `appid` + 把对应私钥放进 `keys/` 即可。

### 3. 用微信开发者工具打开

把 `miniprogram/` 目录作为项目根目录导入开发者工具即可预览。

### 4. 用 CI 命令上传 / 预览

```bash
# 生成预览二维码（保存为 preview.jpg）
npm run preview

# 上传到体验版
npm run upload

# 上传时指定版本号和说明
npm run upload -- --version 1.0.1 --desc "修复闪退"

# 预览指定页面
npm run preview -- --page pages/stats/stats
```

### 5. 成员管理

```bash
# 查看帮助
npm run member

# 添加体验成员（支持批量）
npm run member add-exp user1,user2,user3

# 添加开发者
npm run member add-dev wytest34 前端开发

# 删除体验成员
npm run member del-exp zhangsan
```

支持的 action：

| action | 含义 |
|---|---|
| `add-exp` / `del-exp` | 体验成员（体验版） |
| `add-exp-dev` / `del-exp-dev` | 体验成员（开发版） |
| `add-dev` / `del-dev` | 开发者 |
| `add-op` / `del-op` | 运营者 |
| `add-data` / `del-data` | 数据分析者 |

> 操作后会发到管理员微信，待管理员确认后生效。

---

## 🎨 设计系统

全部走 CSS 变量，明暗主题无缝切换。改主题色只需改一个变量：

```css
page {
  --color-primary: #4A90E2;     /* 轻舟蓝 */
  --color-accent:  #FF9500;     /* 橙色强调 */
  --color-priority-high: #FF4D4F;
  --color-priority-mid:  #FAAD14;
  --color-priority-low:  #52C41A;
  /* ... */
}

page.theme-dark {
  --color-primary: #5DA3F5;     /* 暗色主题适配 */
  --color-bg: #0F172A;
  /* ... */
}
```

---

## 📦 数据存储

所有 Todo 数据通过 `wx.setStorageSync` 存储在用户本地，不上传服务器。

数据结构定义在 `miniprogram/utils/store.js`：

```javascript
{
  id:        string,    // 唯一 ID
  title:     string,    // 待办内容
  category:  string,    // 分类: work | life | shopping | study | other
  priority:  string,    // 优先级: high | mid | low
  dueDate:   number,    // 截止时间戳（0 表示无）
  done:      boolean,   // 是否完成
  archived:  boolean,   // 是否归档
  createdAt: number,
  doneAt:    number,
}
```

---

## 🔒 凭证安全（重要）

本项目采用**硬编码 + .gitignore 双保险**方案：

| 文件 | 是否进 git | 说明 |
|---|---|---|
| `miniprogram/project.config.json` | ✅ 提交 | 包含 appid（公开信息，非敏感） |
| `keys/private.<appid>.key` | ❌ 忽略 | 私钥文件，`.gitignore` 已配置 |
| `keys/private.example.key` | ✅ 提交 | 占位文件 |

**push 到 GitHub 前的检查清单**：

```bash
# 确认私钥不在暂存区
git status

# 应当看不到 keys/private.wx*.key
# 只应看到 keys/README.md 和 keys/private.example.key
```

如果担心，可以在 push 前手动跑一次：

```bash
git ls-files | findstr "private"
# 期望输出只有 keys/private.example.key，没有真实 .key
```

---

## 🧰 技术栈

- **框架**：微信小程序原生（无任何 React/Vue/Taro/Remax 依赖）
- **基础库**：libVersion `2.32.0`
- **CI 工具**：
  - `miniprogram-ci` ^1.9.8（上传/预览/SourceMap）
  - `miniprogram-mp-ci` ^1.0.0（成员管理）
- **运行时**：Node.js >= 14

---

## 📝 后续扩展建议

这是一个**模板项目**，可以基于它拓展任何业务：

1. 把 `pages/` 里的 Todo 业务删掉，改成你自己的页面
2. `utils/store.js` 是数据层模板，可改造为请求服务端 API
3. CI 脚本和成员管理是即开即用的基础设施，**不需要改**
4. 设计系统（CSS 变量）已经搭好，**改主题色只需改一处**

---

## 💖 支持这个项目

如果这个模板：

- ✅ 帮你**省下了从零搭建的几小时**
- ✅ 让你**第一次跑通了小程序 CI 预览**
- ✅ 给你**学小程序原生开发提供了参考**

**请花 1 秒点个 ⭐ Star** —— 这是最低成本、对作者却最有意义的反馈。
你的 Star 会让更多需要它的开发者发现这个模板。

👉 [**点击给本仓库 Star**](https://github.com/lightcraft27/lightcraft-miniapp-template) 👈

也欢迎你：
- 🐛 [提 Issue](https://github.com/lightcraft27/lightcraft-miniapp-template/issues) 反馈 bug 或建议
- 🔀 Fork 后改造成自己的项目，并在 README 里链接回这个仓库
- 📣 分享给身边正在做小程序的朋友

---

## 📌 模板来源

- **作者**：轻舟（@lightcraft）
- **小程序账号**：轻舟测量计算工具（wx3971fd454674f8b5）
- **创建日期**：2026-04-28
- **仓库地址**：<https://github.com/lightcraft27/lightcraft-miniapp-template>
