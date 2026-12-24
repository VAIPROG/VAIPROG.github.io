---
title: "Kumir 3 · Alpha 6 — 读取一个单元格时发生了什么"
description: "嵌套表、排序和带网页客户端的持久化 HTTP API。"
pubDate: 2026-12-23
author: VAI_PROG
tags: ['kumir', 'rust', 'compiler']
lang: zh
translationKey: kumir-alpha-6
---

假设成绩表的每一行又是一张表，记录一位选手每道题的得分。现在要改第二位选手第三道题的分数。在 Alpha 6 中，我为解释器和编译器都加上了嵌套读写。

先准备两行相同的数据，改动第二行的一个分数，再打印两行。第一行应该保持原样。这个小测试能帮助理解访问元素和复制整行的区别。

## 省掉多余的复制

解释器读取表和字符串时不再复制它们。两种模式都支持 KITE 16 的排序、均值、频次和去重功能，可以统计每个分数对应的人数。

这次还带来了持久化 HTTP API 和网页客户端。可以从浏览器写入一条记录，再发一次请求读取，检查两次调用之间保留了哪些数据。

[下载 Kumir 3 · v0.2.0-alpha.6](https://github.com/VAIPROG/kumir3-core/releases/tag/v0.2.0-alpha.6)
