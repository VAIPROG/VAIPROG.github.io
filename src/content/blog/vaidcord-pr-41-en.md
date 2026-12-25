---
title: "VAIDCORD · Why two bots share one reaction in a 515-file PR"
description: "Inside PR #41, a fourth SDK, a local chat called MockCord and a test for one extra click."
pubDate: 2026-12-25T06:00:00Z
author: VAI_PROG
tags: [vaidcord, mockcord, discord, typescript]
lang: en
translationKey: vaidcord-pr-41
---

Two bots add the same emoji to a message. The first bot removes its reaction, then tries to remove it again. How many votes should remain?

One. The second bot never took its vote back. A counter that drops by one on every removal would erase somebody else’s vote. That’s why [PR #41](https://github.com/VAIPROG/vaidcord/pull/41) includes a test that checks the second bot’s vote after the duplicate removal.

As I write this, the PR spans 59 commits and 515 changed files. These two bots are my favourite way to explain why I changed so much.

## One chat for four SDKs

VAIDCORD is my set of libraries for Discord bots. This branch adds TypeScript on Bun 1.4.4+ alongside Python, Rust and Go. All four can run scenarios against the same local Rust server. I call it MockCord.

![MockCord chat with channels and bot profiles](/blog/vaidcord/mockcord.png)

Switching users in the browser makes permissions easy to test. In [Mod Desk](https://github.com/VAIPROG/vaidcord/blob/2020b7f97b2512c7e615483a3c876b33d168af91/docs/examples.md#mod-desk), I send `!report spam` to open case 1. As a guest I try `!close 1` and get `Staff only`. As a moderator I should be able to close the case exactly once.

## Who answered !party?

In [another test](https://github.com/VAIPROG/vaidcord/blob/2020b7f97b2512c7e615483a3c876b33d168af91/vaidcord-py/examples/Two_Bots_One_Room.py), Orbit hosts a game night and Tempo handles the music. A user types `!party` in `game-night`. Orbit says “Two spots left” and Tempo replies “Playlist ready”.

Three messages in the channel, both replies present. That sounds like a passing test. But what if Orbit sent both? You’d spot the wrong avatar in the chat. A message count would miss it.

I ask each bot to find its own reply and check the author ID against the bot’s ID.

~~~python
reply = await bot.wait_for_reply(prompt, timeout_ms=0)
assert reply["author"]["id"] == str(bot.bot_id)
~~~

Try replacing `await bot.send_message` with `await host.send_message` in the example. The host now speaks for both bots. The test should fail on Tempo’s turn even though you can still read both replies. Little experiments like this are why I like having a local chat.

## What the simulator can tell me

Suppose two bots join separate voice channels. MockCord routes PCM frames by channel, so I can check that audio doesn’t leak between them. It doesn’t simulate Discord’s UDP transport or DAVE encryption. I still need Discord to test a real call.

[The PR is open](https://github.com/VAIPROG/vaidcord/pull/41). To try a multi-bot scenario, start with [Two Bots, One Room](https://github.com/VAIPROG/vaidcord/blob/2020b7f97b2512c7e615483a3c876b33d168af91/vaidcord-py/examples/Two_Bots_One_Room.py). If you already use the embedded Python server, see [my migration notes for 1.0.0](/blog/vaidcord-1-0-0-en/).
