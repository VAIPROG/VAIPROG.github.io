---
title: "How I brought Liquid Glass to Vue and found 29 extra pixels"
description: "A wandering menu button, a Dock behind Chrome’s toolbar and the cost of blurring 122 tags."
pubDate: 2026-12-25T07:55:00Z
author: VAI_PROG
tags: [vue, liquid-glass, webgl, design]
lang: en
translationKey: liquid-glass-vue
---

I open the blog on my phone. The menu button is right where I put it. A few seconds later it slides off the right edge. I refresh, and it comes back. Then it happens again.

My first width check passed. The screen was 412 pixels wide and so was the document. Once WebGL started drawing, the document grew to **441 pixels**. Had I trusted that first screenshot, I’d probably still be adjusting the padding.

All I wanted at the start was a nice button.

## What makes it look like glass?

Imagine a bright line on the wallpaper. You can still make it out through the middle of a glass button, but it bends near the rim. Turning up the blur just gives you a fuzzy straight line.

[Kube’s article](https://kube.io/blog/liquid-glass-css-svg/) gave me an idea for computing the displacement along the rim ahead of time. I sample the lens profile at 128 points and use it to build two maps, one for SVG displacement and one for highlights. A resize means rebuilding them. A press only needs to change the strength of the existing filter.

Try the magnifying glass on [the macOS 27 homepage](/?theme=macos27). Spotlight opens a little past its final size and settles back as a highlight sweeps across it.

<img src="/blog/glass/spotlight.png" width="309" height="596" style="margin-inline:auto;height:auto" loading="lazy" alt="Spotlight results in the mobile macOS 27 theme">

## Bringing the React controls to Vue

I loved how the two round buttons next to the search box in [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass/tree/38ed8b9) merge into the field as you type. My site runs on Astro and Vue, so I used the library’s rendering engine and wrote [Vue components](https://github.com/VAIPROG/VAIPROG.github.io/tree/ebb4c93/src/components/macos/liquid) around it.

A regular HTML button or link handles focus and clicks. One shared WebGL 2 context renders the glass and copies the result to a small canvas inside each component.

The tricky part was a button that had already left the viewport by the time its renderer loaded. A quick flick through the projects could start an import, move the card off screen and trigger cleanup before the import finished.

Here’s a simplified version of the guard.

~~~ts
const token = ++generation
const kit = await import('./layer')
if (token !== generation || !canvas.isConnected) return
~~~

Cleanup increments `generation`. Even if I scroll all the way back before the import finishes, an old request can tell it no longer owns that canvas.

## The missing 29 pixels

Back to the menu button. I measured the right edge of every canvas. The search canvas ended at exactly 441 pixels.

The renderer leaves room for shadows and highlights. Part of that transparent margin extended past the page and counted towards the document width. I clipped horizontal overflow while leaving a little room for the glow. Results can still open vertically over the cards below.

I reloaded and waited eight seconds. Still 412 pixels. My mobile checklist now includes a curious step. Open the page and do absolutely nothing for a few seconds.

The Dock had a separate problem. Chrome’s bottom toolbar could cover the icons. I now use the height and offset of `visualViewport` together with the bottom safe area to position it.

## The glass I hardly noticed

The homepage had 82 skill tags and 40 project stack tags. Each had its own `backdrop-filter`. Meanwhile, I was admiring the big Spotlight animation, which spends most of its life closed.

I removed blur from all 122 tags. On phones, cards in long lists get their gradients and edge highlights from CSS immediately. On desktop I give a card 100 ms before starting the expensive layer. There’s no reason to render a lens for a card that just flew past.

In the same fast scroll test in Chromium, median frame time dropped from 46 to 33 ms in the macOS theme. That was an emulated device. At 60 fps the budget is roughly 16.7 ms, so there’s plenty left to do.

## What I want to try next

I want to repeat the test on physical phones, especially when the keyboard opens, the viewport shrinks and search expands at once. I also want to compare a cold load with a second visit on the same device.

I miss the way light follows a finger across a button. I’d like to try full refraction only on the list button being touched and run the scroll test again.

For now, try switching languages at the top of [this article in the glass theme](/blog/liquid-glass-vue-en/?theme=macos27&lang=en). A wave of colour called Sweep spreads out from the button and reveals the same story in another language. This time it has permission to go past the edge of the screen.
