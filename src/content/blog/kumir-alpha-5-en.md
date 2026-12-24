---
title: "Kumir 3 · Alpha 5 — One source file, two ways to run it"
description: "Compare a loop in the interpreter and a native executable."
pubDate: 2026-12-20
author: VAI_PROG
tags: ['kumir', 'rust', 'compiler']
lang: en
translationKey: kumir-alpha-5
---

After Alpha 4 I wanted a small compiler test where an extra iteration would be obvious. How many times will this program say hello?

~~~kumir
алг главный
нач
  нц 3 раз
    вывод "Привет!"
  кц
кон
~~~

Save this as `hello.kum`. In the extracted release directory, run `./interpreter-cli hello.kum`. Then build with `./kumir3-compiler hello.kum -o hello` and run `./hello`. Both runs should print three greetings. This release requires Rust 1.100.1 for compilation.

## Try the boundary case

Replace three with zero. Even one greeting means something went wrong. For a longer test I put [six loop forms](https://github.com/VAIPROG/kumir3-core/blob/v0.2.0-alpha.5/examples/corpus/1-osnovy/cikly/shest-form.kum) in one file.

I also fixed HTTP text handling when a UTF-8 character spans two response chunks. Cyrillic text makes this bug particularly easy to spot.

[Download Kumir 3 · v0.2.0-alpha.5](https://github.com/VAIPROG/kumir3-core/releases/tag/v0.2.0-alpha.5)
