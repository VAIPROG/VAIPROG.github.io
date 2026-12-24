---
title: "Kumir 3 · Alpha 7 — Why seven divided by two gives 3.5"
description: "Migrating binary search and loading a Rust library."
pubDate: 2026-12-24
author: VAI_PROG
tags: ['kumir', 'rust', 'compiler']
lang: en
translationKey: kumir-alpha-7
---

If binary search broke after an update, check the midpoint calculation first. I fixed the compiler in Alpha 7 so `/` preserves the fractional part at every optimization level.

~~~kumir
алг главный
нач
  вывод 7 / 2
  вывод -7 див 2
  вывод -7 мод 2
кон
~~~

Both modes print `3.5`, `-3` and `-1`. Integer division with `див` truncates toward zero. Check the remainder by reconstructing the dividend with `(-3) * 2 + (-1) = -7`.

## Updating older code

For nonnegative indices I use `л + (пр - л) див 2`. The index stays integral and the two large bounds never have to be added together. Keep the `runtime` directory beside the compiler for native builds with fractional division.

Alpha 7 also adds experimental KITE 15 ABI v1. My [Rust example](https://github.com/VAIPROG/kumir3-core/tree/v0.2.0-alpha.7/examples/extensions) counts Unicode characters from either execution mode. Only load trusted libraries because they inherit the permissions of the process.

[Download Kumir 3 · v0.2.0-alpha.7](https://github.com/VAIPROG/kumir3-core/releases/tag/v0.2.0-alpha.7)
