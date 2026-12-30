---
title: "lvgl_theme_shadcn: shadcn/ui theme for LVGL"
description: "A C99 theme that restyles every core LVGL 9 widget in the shadcn/ui style, with light and dark palettes switchable at run time and no_std Rust bindings."
---

# lvgl_theme_shadcn: the shadcn/ui look on LVGL 9

I do not like the default theme of LVGL. The project comes from that, and there is no nobler reason.

LVGL is the library that draws the interface on many small screens driven by a microcontroller. shadcn/ui is a collection of React components for the web, with thin borders and few colours. This theme gives LVGL the look of shadcn/ui. You call one function at startup, and you keep writing ordinary LVGL code.

## One evening, then the rest

The first commit is from 14 October 2026 at 19:20. The panels and the buttons came first, then the switches, the sliders, the text fields and the calendar. The commit of version 0.1.0 is from 00:06, the same night.

Then you find what is missing. The LED widget was invisible, because nothing drew its background. The needles of the dials were invisible too, because the lines had no style. In December, I still had to correct slider knobs that were cut off.

## What does not survive the trip from the web

shadcn/ui uses translucent borders in its dark palettes. LVGL would mix them with whatever is below, so the theme replaces them with opaque colours.

In all the shadcn/ui base palettes, the accent colour is the same as the muted background colour. A button without a background, placed on a muted panel, did not change at all when you pressed it. On a touch screen, you press again, then you blame the screen. For these buttons, the pressed state now mixes in 15% of the text colour.

On the web, a medium weight is one line of CSS. In LVGL, it is another font, and it takes its own space in the flash memory. So the theme accepts a medium font, and does without it if you do not give one.

## What it costs

There are no shadows, no blur and no gradients, only flat fills and thin borders. On a Cortex-M4, the theme takes about 16 KB of code and constants. It also uses about 6 KB of memory for each display, measured on a 32-bit computer.

You can change the palette while the program runs, and the widgets that exist change colour in place. The LEDs are the exception: their colour is set when they are created.

## A gallery that is also a test

The images of the gallery are not only there to look good. The tests draw the same scenes again and compare them with these files, with a tolerance of 0.1% of the pixels. If a change moves a button, a test fails, and I must look at the new image before I accept it.

The theme needs LVGL 9.6 or newer. It does not style the widgets that show media, such as images, GIFs, videos and QR codes. Xila uses it for its own interface.

## Explore the project

- [Source code and gallery](https://github.com/AlixANNERAUD/lvgl_theme_shadcn)
- [Rust bindings on crates.io](https://crates.io/crates/lvgl_theme_shadcn)
- [Listed in awesome-shadcn-ui, under Ports](https://github.com/birobirobiro/awesome-shadcn-ui#ports)
- [In the Arduino library manager](https://www.arduinolibraries.info/libraries/lvgl_theme_shadcn)
