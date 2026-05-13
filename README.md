# HVAC 暖通设计工具

> 一个开源、零安装、可在浏览器中直接使用的暖通设计辅助工具。
> 纯前端实现（HTML + CSS + JS），无后端依赖，可一键部署到 GitHub Pages。

- 仓库：<https://github.com/songshijie666/HVAC_Design>
- 在线访问：<https://songshijie666.github.io/HVAC_Design/>
- 维护人：songshijie666
- 联系方式：暖通设计助手 - 宋老师 / 13785962626（同微信号）

---

## 功能概览

四个一级模块：

| # | 模块 | 行为 |
| -- | ---- | ---- |
| 一 | **设计说明模板** | 加载 TXT → 自动检测字段 → 动态表单 → 替换数值 → 复制 / 下载 |
| 二 | **专项设计说明** | 加载 TXT → 直接展示 → 复制 / 下载 |
| 三 | **暖通详图**     | iframe 内嵌 PDF（高度 720px），不跳转 |
| 四 | **产品样本**     | iframe 内嵌 PDF（高度 720px），不跳转 |

- 全站「返回」按钮 + 面包屑导航；浏览器后退键等同返回
- 模板字段：建筑面积、建筑高度、地上层数、地下层数、总热负荷、采暖面积、热指标、总冷负荷、空调面积、冷指标
- 字段检测只替换首处匹配（不加 `/g` flag），保护描述性文字不被误伤
- 复制：优先 Clipboard API，失败自动降级到 `document.execCommand('copy')`
- TXT 加载失败显示「该文件待上传」占位
- 校验：所有可见字段必填，空值红框 + Toast 列出缺项 + 自动 focus 第一个空字段

---

## 项目结构

```
HVAC_Design/
├── index.html            主页面（单页应用，无刷新切换）
├── style.css             样式表
├── main.js               应用逻辑（导航 / TXT / PDF / 字段检测）
├── config.js             数据驱动：站点地图 + 字段定义 + 文件路径
├── README.md             本文件
├── .nojekyll             阻止 GitHub Pages 的 Jekyll，避免 404
└── assets/
    └── files/
        ├── template/     53 个设计说明模板 TXT（住宅 / 公建 / 工业 / 其他）
        ├── special/      20 个专项设计说明 TXT（冷热源 / 供暖 / 空调 / 防烟 / 排烟 / 人防）
        ├── detail/       46 个暖通详图 PDF（供暖 / 空调 / 通风 / 人防 / 设计专篇 / 其他详图）
        └── prod_sample/  12 个产品样本 PDF
```

详细路径见 `config.js` 中的 `SITE_MAP`。

---

## 本地预览

只需任意静态文件服务器即可。常见做法：

```bash
# Python 3
python -m http.server 8080

# Node（任一）
npx serve .
npx http-server -p 8080
```

然后浏览器访问 <http://localhost:8080/>。
> 直接双击 `index.html` 用 `file://` 协议打开会被浏览器拦截 `fetch`，**请务必通过 HTTP 访问**。

---

## 部署到 GitHub Pages

1. 将完整代码 push 到 GitHub 仓库的 `main` 分支根目录。
2. 仓库主页 → **Settings → Pages**。
3. **Source** 选择 `Deploy from a branch`，分支选 `main`、目录选 `/ (root)`，保存。
4. 等待 1–2 分钟，绿色 ✔ 出现后访问：
   `https://<用户名>.github.io/HVAC_Design/`
5. 确保仓库根目录存在 `.nojekyll` 文件（已包含）—— 否则中文路径与括号会被 Jekyll 过滤导致 404。

### 资源放置说明

- 完整资源约 150 MB，总文件 131 个，远低于 GitHub Pages 单仓库 1 GB 软限制，可**直接放仓库**。
- 资源量大于 800 MB 时，可改用 jsDelivr CDN，仅需修改 `config.js` 中的：

  ```js
  const ASSET_BASE = 'https://cdn.jsdelivr.net/gh/songshijie666/HVAC_Design@main/assets/files/';
  ```

  代码与站点地图都不需要动。

---

## 字段检测算法（v1.2 patterns 数组方案）

每个字段定义一个有序的 `patterns` 数组，按优先级依次尝试，**首个命中者胜出**：

```js
{
  key: 'coolIndex',
  label: '冷指标',
  unit: 'W/㎡',
  patterns: [
    /(空调面积冷指标[：:])(\d+(?:\.\d+)?)(W\/㎡)/,  // 更具体的写法必须先尝试
    /(冷指标[：:])(\d+(?:\.\d+)?)(W\/㎡)/
  ]
}
```

关键设计：

1. **无 `/g` flag** —— 只匹配 / 替换首处，避免误伤描述性文字（如「防烟分区最大允许建筑面积为 2000㎡」）。
2. **patterns 顺序敏感** —— 更具体的写法（如「空调面积冷指标」）必须排在通用写法（「冷指标」）之前。
3. **三组捕获约定** —— 每个 pattern 都是 `(前缀)(数值)(后缀)`，替换时保留前后缀不变。

已识别的 5 类模板结构：

| 类型 | 数量 | 代表文件 | 特征 |
| ---- | ---- | -------- | ---- |
| 标准型 | 49 | `villa.txt`、`TeachingBuilding.txt` | 主流写法，patterns 第 1 项命中 |
| 轴线面积型 | 1 | `greenhouse.txt` | 「轴线面积为」代替「建筑面积」 |
| 消防改造型 | 1 | `FireAlteration.txt` | 「项目总建筑面积」、「地上共 N 层」 |
| 医院改造型 | 1 | `HospitalRenovationProject.txt` | 「空调冷负荷」、`KW` 大写、「空调面积冷指标」 |
| 地下车库型 | 1 | `UndergroundGarage.txt` | 仅地下层数，无地上层数 / 建筑高度 |

---

## TXT 模板格式约定

模板为「已填值嵌入式」—— 参数以数值形式直接写在自然语言中，例如：

```
本项目建筑面积为666.66㎡，建筑高度为13.10m，地上4层，地下1层。
供暖指标：总热负荷：19.67kW；采暖面积（计算建筑面积）：666.66㎡；热指标：29.5W/㎡。
```

替换原则：

- 保持原文格式与上下文不变
- 只替换数值部分（保留前缀、后缀、单位变体）
- 只替换首处出现（项目主参数通常在首行）

所有模板都以「特别提醒：」前言开头（北京基准、仅供暖 + 自然防排烟、不含绿建 / 装配式），替换不影响该前言。

---

## 浏览器兼容

| 浏览器 | 支持 |
| ------ | ---- |
| Chrome / Edge（基于 Chromium） | ✅ |
| Firefox | ✅ |
| Safari  | ✅ |

仅适配电脑端（min-width 1024）。

---

## 验收清单

| # | 验收点 | 通过标准 |
| - | ------ | -------- |
| AC1 | 导航 | 从首页能进入 131 个末级节点，「返回」可逐级回退 |
| AC2 | TXT 加载（模板） | 53 个模板 TXT 都能正确显示 |
| AC3 | 字段检测 | 8 个样例字段命中数符合 URS §6.4 |
| AC4 | 表单生成 | 输入框初始值为空，placeholder 显示模板示例 |
| AC5 | 替换输出 | 修改值后只替换首处 |
| AC6 | 复制 / 下载 | 文件名 `设计说明-{中文名}.txt` |
| AC7 | PDF 浏览 | 46 个详图 + 12 个产品 PDF 都能 iframe 加载 |
| AC8 | 专项 TXT | 20 个专项 TXT 能展示 + 复制 + 下载 |
| AC9 | 部署 | GitHub Pages 在线访问，所有功能正常 |
| AC10 | 跨浏览器 | Chrome / Edge / Safari / Firefox 主流版本无差异 |

---

## 许可

本项目以开源方式发布，欢迎暖通设计同行使用、改进与贡献。
详细许可见仓库 `LICENSE` 文件（如未包含可自行添加 MIT 等开源许可）。
