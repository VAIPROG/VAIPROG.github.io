---
title: "VAIDCORD 1.0.0 · Getting your Python tests ready"
description: "MockCord will replace the embedded server. Here’s how to run an echo bot and move your first fixture before release."
pubDate: 2026-12-25T07:00:00Z
author: VAI_PROG
tags: [vaidcord, mockcord, python, migration]
lang: en
translationKey: vaidcord-1-0-0
---

Search your tests for `MockBot` and `MockDiscordServer`. I’ve removed the embedded Python server on the branch targeting VAIDCORD 1.0.0. Importing either old class now gives you migration instructions.

**1.0.0 is still in development.** The examples below use [this snapshot of PR #41](https://github.com/VAIPROG/vaidcord/blob/2020b7f97b2512c7e615483a3c876b33d168af91/README.md). I haven’t announced a release date.

## Start with one hello

You’ll need Rust with Cargo and uv. From the root of that checkout, run these commands in order.

~~~sh
cargo install --locked --path mockcord
cd vaidcord-py
uv run --locked python examples/Your_First_ECHO_bot.py
~~~

The example sends `!echo hello`, checks the bot’s reply and prints `hello`. You can do this before creating a Discord application.

## Moving a fixture

I’d start with an empty channel. Create it, send one message and check that the history contains exactly one entry. Run this in your `vaidcord-py` environment.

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

The context manager starts a separate MockCord process and stops it when the block ends. If you already have a running workspace, connect with `MockCordClient` and close the client after the test.

Old state exports don’t migrate automatically. If you have custom server subclasses or fixtures for invites and templates, identify the data each test needs and recreate it during setup. Here’s my [Python migration table](https://github.com/VAIPROG/vaidcord/blob/2020b7f97b2512c7e615483a3c876b33d168af91/vaidcord-py/docs/MOCK.md).

## What if you just type !echo?

There’s a small detail in the echo bot that’s easy to miss. Leave the message blank and the bot shows you how to use the command. I like starting a migration with a pair of tests like this. First check the usual reply, then take one word out of the request.

In [the example](https://github.com/VAIPROG/vaidcord/blob/2020b7f97b2512c7e615483a3c876b33d168af91/vaidcord-py/examples/Your_First_ECHO_bot.py), add a second call after the first `api.ask` inside the `async with MockCord(...)` block.

~~~python
await api.ask(
    "!echo",
    dispatcher=app,
    expected="Try !echo hello",
)
~~~

Suppose I accidentally remove the hint during a refactor. The first test still gets its `hello`. The second catches what changed for someone trying the command for the first time.

For a bigger bot, I’d pick one command and write down the expected replies to two different inputs before moving the rest of the server setup.

## Why four languages at once?

I want the same scenario to work in Python, Rust, Go and TypeScript. Take a service status message. The bot posts it, edits it, reads it back and pins it. A status change should leave one up-to-date message in the channel. You can compare [all four examples](https://github.com/VAIPROG/vaidcord/blob/2020b7f97b2512c7e615483a3c876b33d168af91/docs/examples.md#update-a-status-message).

Before publishing I need to check the versions and lockfiles, build Rust with all features and install the packaged npm tarball in a clean directory. Watch [VAIDCORD releases](https://github.com/VAIPROG/vaidcord/releases) for 1.0.0.
