---
title: "把 Liquid Glass 移植到 Vue 后，我找到了多出来的 29 个像素"
description: "菜单按钮为什么会跑出屏幕？Chrome 的底栏怎么挡住了 Dock？给 122 个标签加模糊又要花多少时间？"
pubDate: 2026-12-25T07:55:00Z
author: VAI_PROG
tags: [vue, liquid-glass, webgl, design]
lang: zh
translationKey: liquid-glass-vue
---

我在手机上打开博客，菜单按钮好好地待在右上角。几秒后，它慢慢跑出了屏幕。刷新一下，按钮回来了。再等几秒，它又跑了。

第一次检查时，屏幕宽 412 像素，页面也宽 412 像素。等 WebGL 开始绘制，页面宽度却变成了 **441 像素**。如果只看刚加载完的截图，我大概还在调内边距。

一开始，我只是想做一个好看的按钮。

## 玻璃感从哪里来？

想象壁纸上有一条亮线。透过按钮中央还能看清它，到了边缘它却弯了。把模糊半径调大，只会得到一条模糊的直线。

读完 [Kube 的文章](https://kube.io/blog/liquid-glass-css-svg/)，我决定提前计算边缘各点的偏移量。我在透镜截面上取了 128 个采样点，生成一张 SVG 位移图和一张高光图。面板尺寸变了才需要重建。按下按钮时，只要改变滤镜强度就行。

在 [macOS 27 主题首页](/?theme=macos27) 点一下放大镜。Spotlight 展开时会稍微超过最终尺寸，再轻轻弹回来，同时一道高光从面板上掠过。

<img src="/blog/glass/spotlight.png" width="309" height="596" style="margin-inline:auto;height:auto" loading="lazy" alt="macOS 27 手机主题中的 Spotlight 搜索结果">

## 从 React 到 Vue

我很喜欢 [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass/tree/38ed8b9) 搜索框旁边那两个圆形按钮。开始打字，它们就融进了输入框。我的网站用的是 Astro 和 Vue，于是我保留了库的渲染引擎，写了一套 [Vue 组件](https://github.com/VAIPROG/VAIPROG.github.io/tree/ebb4c93/src/components/macos/liquid)。

普通的 HTML 按钮和链接负责焦点与点击。所有玻璃表面共用一个 WebGL 2 上下文，绘制结果会复制到各个组件的小画布上。

麻烦出在渲染模块加载完成之前。手指快速划过项目列表，卡片刚请求模块就离开了屏幕，清理工作已经完成，`import()` 却刚刚返回。

我把检查逻辑简化成了三行。

~~~ts
const token = ++generation
const kit = await import('./layer')
if (token !== generation || !canvas.isConnected) return
~~~

每次清理都会增加 `generation`。即使我在加载结束前又滑回原位，旧请求也知道自己已经不能继续操作这块画布了。

## 多出来的 29 个像素

回到菜单按钮。我逐个测量画布的右边界，发现搜索框的画布恰好延伸到了第 441 个像素。

渲染器在四周给阴影和高光留了空间。透明区域有一部分超出了页面，浏览器把它也算进了宽度。我限制了横向溢出，同时给光晕留出一点余量。搜索结果仍然可以向下展开，覆盖下面的卡片。

修复后我刷新页面，特意等了八秒。宽度还是 412 像素。现在我的手机测试流程里多了一步，打开页面，然后几秒钟什么都别做。

Dock 遇到的是另一个问题。Chrome 底部工具栏会盖住图标。现在我结合 `visualViewport` 的高度、偏移量和底部安全区域来确定 Dock 的位置。

## 最容易忽略的玻璃

首页有 82 个技能标签和 40 个项目技术标签，每个都有独立的 `backdrop-filter`。我却一直盯着大部分时间都处于关闭状态的 Spotlight 动画。

我去掉了这 122 个标签的模糊效果。在手机上，长列表中的卡片直接用 CSS 绘制渐变和边缘高光。在电脑上，我让卡片等 100 毫秒再启动开销较大的渲染层。快速划过去的卡片就不用绘制透镜了。

同样的 Chromium 快速滚动测试中，macOS 主题的每帧耗时中位数从 46 毫秒降到了 33 毫秒。这是模拟设备上的结果。要达到每秒 60 帧，每帧只有约 16.7 毫秒，还有不少优化空间。

## 接下来我想试什么

我想在真机上重复测试，特别留意键盘弹出、视口缩小和搜索框展开同时发生的时刻。还想在同一台手机上对比第一次访问和缓存生效后的表现。

我很喜欢光线跟着手指移动的感觉。下一步想尝试只给正在触摸的列表按钮开启完整折射，然后重新测量滚动性能。

现在可以打开[玻璃主题下的这篇文章](/blog/liquid-glass-vue-zh/?theme=macos27&lang=zh)，在顶部切换语言。名为 Sweep 的彩色波纹会从按钮向外扩散，露出另一个语言版本。这一次，我允许它越过屏幕边缘。
