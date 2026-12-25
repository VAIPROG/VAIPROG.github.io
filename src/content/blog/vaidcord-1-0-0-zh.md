---
title: "VAIDCORD 1.0.0 · 提前迁移 Python 测试"
description: "MockCord 将取代内置服务器。先运行回声机器人，再迁移第一个测试用例。"
pubDate: 2026-12-25T07:00:00Z
author: VAI_PROG
tags: [vaidcord, mockcord, python, migration]
lang: zh
translationKey: vaidcord-1-0-0
---

先在测试代码里搜索 `MockBot` 和 `MockDiscordServer`。我已经在准备 VAIDCORD 1.0.0 的分支上移除了内置 Python 服务器。导入这两个旧类时会看到迁移提示。

**1.0.0 尚未发布。** 下文使用的是 [PR #41 的这个版本](https://github.com/VAIPROG/vaidcord/blob/2020b7f97b2512c7e615483a3c876b33d168af91/README.md)，发布日期还没有确定。

## 先让机器人回复 hello

准备好 Rust、Cargo 和 uv，在这个版本的仓库根目录下依次运行以下命令。

~~~sh
cargo install --locked --path mockcord
cd vaidcord-py
uv run --locked python examples/Your_First_ECHO_bot.py
~~~

示例会自动发送 `!echo hello`，检查机器人的回复并输出 `hello`。这一步无需创建 Discord 应用。

## 迁移第一个测试

我建议先建一个空频道，发一条消息，然后确认历史记录里正好有一条消息。请在 `vaidcord-py` 环境里运行下面的代码。

~~~python
import asyncio
from vaidcord import MockCord

async def main():
    async with MockCord("mockcord") as api:
        room = await api.create_channel("launch")
        await api.send_message(room, {"content": "Ready"})
        assert len(await api.list_messages(room)) == 1

asyncio.run(main())
~~~

进入代码块时，`MockCord("mockcord")` 会启动独立进程，退出时自动关闭。如果已有运行中的工作区，可以用 `MockCordClient` 连接，测试结束后关闭客户端。

旧服务器导出的状态不会自动迁移。如果你写过服务器子类，或者测试依赖邀请和模板，需要在测试准备阶段重新创建所需的数据。具体替换方式请看 [Python 迁移表](https://github.com/VAIPROG/vaidcord/blob/2020b7f97b2512c7e615483a3c876b33d168af91/vaidcord-py/docs/MOCK.md)。

## 如果只输入 !echo 呢？

第一次运行时很容易忽略一个细节。如果命令后面没有内容，机器人会提示你怎么用。我喜欢用这样一对测试开始迁移。先检查正常回复，再从请求里删掉一个词。

打开[示例源码](https://github.com/VAIPROG/vaidcord/blob/2020b7f97b2512c7e615483a3c876b33d168af91/vaidcord-py/examples/Your_First_ECHO_bot.py)，在 `async with MockCord(...)` 代码块里第一次调用 `api.ask` 之后再加一次调用。

~~~python
await api.ask(
    "!echo",
    dispatcher=app,
    expected="Try !echo hello",
)
~~~

假设我重构时不小心删掉了提示，第一项测试依然会收到 `hello`。第二项却能发现，第一次尝试这条命令的用户已经得不到帮助了。

迁移大型机器人时，我也会先挑一条命令，写下两种输入分别应该得到的回复，再去迁移整个服务器环境。

## 为什么要同时准备四种语言？

我希望同一个场景能在 Python、Rust、Go 和 TypeScript 上复现。比如机器人发送一条服务状态消息，编辑后重新读取，再把它置顶。状态变化后，频道里应该只留下一条最新的记录。可以对照[这四个示例](https://github.com/VAIPROG/vaidcord/blob/2020b7f97b2512c7e615483a3c876b33d168af91/docs/examples.md#update-a-status-message)。

发布前，我还要核对版本和依赖锁文件，启用全部功能编译 Rust，并在干净的目录中安装打包好的 npm 压缩包。1.0.0 发布后可以在 [VAIDCORD 发布页](https://github.com/VAIPROG/vaidcord/releases) 找到。
