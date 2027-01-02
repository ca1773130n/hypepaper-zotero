# HypePaper for Zotero

See what a paper does without leaving your library. Select an arXiv paper in Zotero and the item pane shows a short summary, a link to its code, and a link to the full analysis on [HypePaper](https://hypepaper.app/?utm_source=zotero&utm_medium=readme&utm_campaign=zotero-plugin), your first academic research assistant.

[中文说明](#中文说明)

![The HypePaper section in Zotero's item pane](docs/screenshot.png)

## Install

1. Download the `.xpi` file from the [latest release](https://github.com/ca1773130n/hypepaper-zotero/releases/latest).
2. In Zotero, open **Tools → Plugins**, click the gear, and choose **Install Plugin From File…**.
3. Select an arXiv paper and click **Turn on** in the HypePaper section.

Version 1.1.0 is tested on Zotero 11.0 for macOS. Version 1.0.0 was also tested on Zotero 7.0.15. Zotero installs new versions by itself.

## What you see

- The summary, when HypePaper has the paper. In Chinese, Japanese and Korean it is shown in your language when the analysis has been translated, otherwise in English.
- The code link, when HypePaper knows a GitHub repository with stars.
  Before you build on that code, check what its licence allows: [a guide to the licences of paper code](https://blog.hypepaper.app/articles/paper-code-licence-guide).
- Up to three newer papers like the one you selected, each with a link to its page on HypePaper.
- Nothing for items without an arXiv number. The section is hidden.

The buttons and notes are in English, Korean, Japanese and Chinese, following Zotero's language.

## What is sent

Nothing until you click **Turn on**. After that, the arXiv number of each paper you select goes to `api.hypepaper.app`, with your Zotero language when it is Chinese, Japanese or Korean. Titles, notes, files and the rest of your library are not sent.

## Price and license

Free. No account is needed for the summary and links. The source is under the [MIT license](LICENSE).

Questions: support@hypepaper.app

---

## 中文说明

不离开文献库，就能知道一篇论文做了什么。在 Zotero 中选中一篇 arXiv 论文，右侧条目面板会显示简短摘要、代码链接，以及 HypePaper 上完整分析的链接。

**安装**

1. 从[最新发布页](https://github.com/ca1773130n/hypepaper-zotero/releases/latest)下载 `.xpi` 文件。
2. 在 Zotero 中打开「工具 → 插件」，点击齿轮图标，选择从文件安装插件。
3. 选中一篇 arXiv 论文，在 HypePaper 栏目中点击「开启」。

1.1.0 版已在 macOS 版 Zotero 11.0 上测试；1.0.0 版也在 Zotero 7.0.15 上测试过。

**说明**

- 最多列出三篇之后发表的相似论文，点击即可在 HypePaper 上打开。
- 论文分析已有中文翻译时，摘要显示中文；否则显示英文。界面文字支持中文。
- 想在自己的项目里使用论文代码？先看看许可证允许什么：[论文代码许可证指南](https://blog.hypepaper.app/articles/paper-code-licence-guide/zh-Hans)。
- 点击「开启」之前不会发送任何内容。开启后，只会把你选中的论文的 arXiv 编号和 Zotero 的界面语言发送到 `api.hypepaper.app`，不会发送标题、笔记、文件等其他内容。
- 免费，查看摘要和链接无需注册。源码采用 [MIT 许可证](LICENSE)。
