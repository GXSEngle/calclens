# Calclens · 高等数学解题图谱

**See the structure. Find the method.** 看见结构，找到方法。Calclens 由 calculus + lens 组成，是 Calculus Atlas 的 GitHub 公开版。

面向高等数学学习的交互式读本：7 章知识速览、98 个方法、32 道独立练习、12 个交互实验。
公式使用随站托管的 KaTeX，学习记录仅保存在读者自己的浏览器。没有账号系统、跟踪脚本或外部 API。

## GitHub Pages

在仓库 Settings → Pages，使用 **Deploy from a branch → main → /docs**。所有页面、模块、字体与样式均随仓库分发。
此 GitHub Pages 副本独立于原来的私有 ChatGPT 站点。进度存档不自动同步，可通过网站的 JSON 导入导出手动迁移。

## 验证与编辑

网站原生代码在 `docs/`，专题数据在 `docs/content/`。向 `main` 提交更改后，GitHub Pages 可重新部署。
运行 `node qa/verify.mjs` 和 `node qa/labs-test.mjs`；如有 SymPy 再运行 `python3 tests/check-df.py`。
