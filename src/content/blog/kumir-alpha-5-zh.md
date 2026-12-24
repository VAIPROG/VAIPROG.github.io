---
title: "Kumir 3 · Alpha 5 — 同一份源码，两种运行方式"
description: "对比解释器和原生程序中的循环。"
pubDate: 2026-12-20
author: VAI_PROG
tags: ['kumir', 'rust', 'compiler']
lang: zh
translationKey: kumir-alpha-5
---

Alpha 4 之后，我想用一个极短的程序检查编译器。它会问候几次？

~~~kumir
алг главный
нач
  нц 3 раз
    вывод "Привет!"
  кц
кон
~~~

保存为 `hello.kum`。解压发行包后，先执行 `./interpreter-cli hello.kum`，再用 `./kumir3-compiler hello.kum -o hello` 编译并运行 `./hello`。两次都应该问候三次。这个版本的编译器需要 Rust 1.100.1。

## 试试边界值

把三改成零。如果还有输出，就说明循环有问题。我也准备了[六种循环写法](https://github.com/VAIPROG/kumir3-core/blob/v0.2.0-alpha.5/examples/corpus/1-osnovy/cikly/shest-form.kum)供对照。

我还修复了 HTTP 响应分块时 UTF-8 字符被截断的问题。用俄语文本很容易发现这类错误。

[下载 Kumir 3 · v0.2.0-alpha.5](https://github.com/VAIPROG/kumir3-core/releases/tag/v0.2.0-alpha.5)
