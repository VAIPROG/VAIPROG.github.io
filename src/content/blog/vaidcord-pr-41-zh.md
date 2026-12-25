---
title: "VAIDCORD · 改了 515 个文件，为什么还要测试两个机器人点同一个表情？"
description: "PR #41 加入了第四套 SDK 和本地聊天环境 MockCord。一个重复操作就能说明它们有什么用。"
pubDate: 2026-12-25T06:00:00Z
author: VAI_PROG
tags: [vaidcord, mockcord, discord, typescript]
lang: zh
translationKey: vaidcord-pr-41
---

两个机器人给同一条消息点了相同的表情。第一个机器人取消了自己的反应，又试着取消了一次。这时应该还剩几票？

一票。第二个机器人从没撤回自己的票。如果每次收到删除请求就把计数减一，第二个机器人的票也会消失。所以我在 [PR #41](https://github.com/VAIPROG/vaidcord/pull/41) 里加了一个测试，重复取消以后还要检查另一个机器人的票是否仍在。

写这篇文章时，这个 PR 已经有 59 次提交，涉及 515 个文件。要解释为什么改这么多地方，我想先从这两个机器人说起。

## 四套 SDK 共用一个聊天室

VAIDCORD 是我为 Discord 机器人开发的一组库。除了 Python、Rust 和 Go，这个分支还加入了运行在 Bun 1.4.4+ 上的 TypeScript SDK。四种语言都能连接同一个用 Rust 编写的本地服务器，我把它叫作 MockCord。

![MockCord 的频道和机器人资料](/blog/vaidcord/mockcord.png)

在浏览器里切换用户，就能检查命令权限。比如在 [Mod Desk](https://github.com/VAIPROG/vaidcord/blob/2020b7f97b2512c7e615483a3c876b33d168af91/docs/examples.md#mod-desk) 里，我发送 `!report spam` 创建一号工单。用访客身份执行 `!close 1`，机器人会回复 `Staff only`。换成管理员后，同一条命令应该只能成功一次。

## 谁回复了 !party？

在[另一个测试](https://github.com/VAIPROG/vaidcord/blob/2020b7f97b2512c7e615483a3c876b33d168af91/vaidcord-py/examples/Two_Bots_One_Room.py)中，Orbit 负责组织游戏，Tempo 负责音乐。用户在 `game-night` 频道里输入 `!party`。Orbit 说还剩两个位置，Tempo 说歌单准备好了。

频道里有三条消息，两条回复的内容都对。可是，如果两条都是 Orbit 发的呢？在聊天界面里看头像就能发现问题，只检查消息数量却会漏掉它。

所以我让每个机器人找到自己对这条命令的回复，再核对作者 ID。

~~~python
reply = await bot.wait_for_reply(prompt, timeout_ms=0)
assert reply["author"]["id"] == str(bot.bot_id)
~~~

试着把示例里的 `await bot.send_message` 换成 `await host.send_message`。现在主持人替两个机器人发言。虽然两条回复都看得见，轮到 Tempo 时测试应该会失败。我喜欢本地聊天室，就是因为能随手做这样的小实验。

## 本地测试的边界

两个机器人加入不同语音频道时，MockCord 会按频道分发 PCM 音频帧。我可以检查一个频道的声音会不会传到另一个频道。不过它没有模拟 Discord 的 UDP 传输和 DAVE 加密。要验证真实通话，仍然需要连接 Discord。

[这个 PR 还在审核中](https://github.com/VAIPROG/vaidcord/pull/41)。想试试多机器人场景，可以从 [Python 示例](https://github.com/VAIPROG/vaidcord/blob/2020b7f97b2512c7e615483a3c876b33d168af91/vaidcord-py/examples/Two_Bots_One_Room.py) 开始。如果你在用旧版内置服务器，我也写了[迁移到 1.0.0 的准备工作](/blog/vaidcord-1-0-0-zh/)。
