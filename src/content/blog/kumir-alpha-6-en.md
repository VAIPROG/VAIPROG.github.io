---
title: "Kumir 3 · Alpha 6 — Reading a single cell"
description: "Nested tables, sorting and a persistent HTTP API with a web client."
pubDate: 2026-12-23
author: VAI_PROG
tags: ['kumir', 'rust', 'compiler']
lang: en
translationKey: kumir-alpha-6
---

Imagine a scoreboard where each row contains a table of scores. You need to change the second player’s score for task three. In Alpha 6 I added nested reads and writes to both the interpreter and compiler.

Start with two identical rows. Edit a score in the second row and print both. The first row should stay intact. This is a handy way to check the difference between accessing a cell and copying a row.

## Cutting out copies

I removed table and string copies on reads in the interpreter. Both engines now support KITE 16 sorting, averages, frequencies and unique values. You can count how many players earned each score.

The release also includes a persistent HTTP API and web client. Send a record from the browser and read it back in a separate request to check what survives between calls.

[Download Kumir 3 · v0.2.0-alpha.6](https://github.com/VAIPROG/kumir3-core/releases/tag/v0.2.0-alpha.6)
