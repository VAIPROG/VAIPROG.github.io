---
title: "Kumir 3 · Alpha 7 — 为什么七除以二得到 3.5"
description: "更新二分查找算法并加载 Rust 库。"
pubDate: 2026-12-24
author: VAI_PROG
tags: ['kumir', 'rust', 'compiler']
lang: zh
translationKey: kumir-alpha-7
---

升级后二分查找出错？先看看中点的计算方式。我在 Alpha 7 中修复了编译器，现在所有优化级别下的 `/` 都保留小数部分。

~~~kumir
алг главный
нач
  вывод 7 / 2
  вывод -7 див 2
  вывод -7 мод 2
кон
~~~

两种模式都依次输出 `3.5`、`-3` 和 `-1`。`див` 向零截断。用 `(-3) * 2 + (-1) = -7` 就能验算余数。

## 修改旧代码

对于非负下标，我使用 `л + (пр - л) див 2`。这样下标仍是整数，也不用直接把两个很大的边界相加。编译含有小数除法的程序时，请把 `runtime` 目录放在编译器旁边。

Alpha 7 还加入了实验性的 KITE 15 ABI v1。[Rust 示例](https://github.com/VAIPROG/kumir3-core/tree/v0.2.0-alpha.7/examples/extensions)可以在两种模式下统计 Unicode 字符数。请只加载可信的库，因为它们拥有进程的权限。

[下载 Kumir 3 · v0.2.0-alpha.7](https://github.com/VAIPROG/kumir3-core/releases/tag/v0.2.0-alpha.7)
