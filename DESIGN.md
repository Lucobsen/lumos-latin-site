# Design system (as shipped in prototype/assets/style.css)

## Look in one line
- Light, calm, compact. White pages, black text, yellow and pink as accents.

## Colours
- White `#ffffff`: page background, cards, header (97% white).
- Ink `#141414`: all text, button borders, icons. Black is only for text and lines.
- Muted `#4e4b46`: secondary text. Line `#e6e4df`: borders and dividers.
- Brand yellow `#ffdb6e`: badges, step numbers, pins, eyebrow tags.
- Yellow soft `#fffaea`: soft sections, hover on menu, extras, footer tint (footer is `#fcfbf7`). Yellow line `#f3e3b3`: borders on soft areas.
- Sticker yellow `#ffe58f` (with `#ffd84d` on hover): the "Free Salsa & Bachata Night" sticker and dance-icon floor.
- Pink `#cf2c98` (hover `#b72486`): buttons (`--btn`), "Next up" tag, map pin. White text on it is 4.7:1.
- Pink fade `#f7a8d0`, `#fbc6e0`, `#fde1ee`: the "hl" highlight. Swish `#f4c0d1`: line in the dance icons.
- Pink wash `#fdeef5`: "this is you if" boxes and the target class row.

## Fonts
- Headings: Oswald 500 to 700, used at 600, line height 1.15. Fallback Arial Narrow.
- Body: DM Sans 400 to 700, 16px, line height 1.5. Loaded from Google Fonts.
- h1 `clamp(28px, 4.2vw, 42px)`, h2 `clamp(24px, 3.2vw, 32px)`, h3 20px.
- Small text 14px, muted. Tags and badges 11 to 13px, bold, uppercase, letter spaced.
- Buttons 15px bold DM Sans. Nav 15px medium.

## Shape and spacing
- Corner radius `--r` 7px for cards, inputs, images. Buttons `--rb` 20px, small buttons `--rb-sm` 16px (22 Dec 2026). Tags 4px. Round only for language flags, step numbers and pins.
- Content width 1120px, 20px side padding.
- Sections 56px top and bottom (40px on phones). Cards padded 20px. Header 96px high (80px on phones).
- Borders 1px `--line`; buttons and active options 1.5px.

## Buttons
- `.btn`: min height 44px, padding 10px 18px, 1.5px black border, white fill, yellow-soft on hover.
- All buttons pop out with a soft neutral shadow: `--lift`, `--lift-sm` for small buttons, filters and question options, `--lift-up` on hover. The try-out box (`tw-box`) is 29px round with a larger shadow.
- `.btn-pink`: pink fill and border, white text, darker pink on hover. This is the one main button ("Book a try-out").
- `.btn-yellow`: yellow fill, for rare secondary use.
- Question options (`.q-opt`): full width, 56px high, line border, yellow-soft and black border on hover, small arrow.
- Links (`.link`): bold, pink fade drawn behind the text, grows on hover.

## Cards
- `.card`: white, 1px line border, 7px radius, 20px padding. On soft sections the border turns yellow-line.
- Question card on the home page: white, 580px wide, soft shadow `0 10px 30px rgba(20,20,20,.10)`.
- News card: white, line border, image or price block on top. The first card is bigger (1.5fr against 1fr) with a yellow price block.
- Event, studio and level cards follow the same border and radius. Date box: 76px, black border.

## Try-out page (/en/try-outs/, /nl/proefles/, 9 Dec 2026)
- Classes start with `tw-`. Head: title and a white box with the next try-out week (`tw-box`), photo beside it.
- Steps (`tw-steps`) use the yellow step numbers. Classes per day (`tw-days`) reuse the schedule rows, one pink "Book · €5" button per class.
- Level cards (`tw-level`): photo or video on top, small tag, text. Timeline (`tw-timeline`) for "Your first hour".
- Pauline's tip is a quote figure (`tw-quote`). After-try-out cards (`tw-after`) follow the normal card.
- `ph-box`: pink dashed box for a missing part (video, photo, quiz). Shown on the hidden preview only, never on lumoslatin.nl.

## The "hl" highlight
- `.hl` and `.mark`: a pink stroke behind the lower 58% of a word, e.g. "you shine!". Gradient from `--fade-a` to `--fade-b`, left to right.
- Hand-drawn corners (shape A): `4px 14px 6px 18px / 10px 4px 12px 5px`. Breaks cleanly over lines.

## Look settings (content/settings.json, written on the `<html>` tag)
- Now: `hl_shape` "A", `hl_color` "Pink", `btn_color` "Pink", `q_bg` "White".
- Tag: `data-shape="A" data-color="Pink" data-btn="Pink" data-qbg="White"`.
- `hl_shape` A, B or C: A flat ends; B and C rounder, three-layer stroke. C is taller.
- `hl_color` Pink, Purple (`#8a5cc9`), Lilac (`#b03fa8`), Rose (`#d2386a`), Orchid (`#9f4ab4`), Moving (drifts pink to purple, 6s). Also sets pink accents and the dance-icon swish.
- `btn_color` Pink or Purple (`#9835b6`, hover `#842e9e`). Buttons only.
- `q_bg` White or Yellow. Yellow gives the question card a soft yellow radial gradient (`#fffaea` to `#ffe8a3`).

## Motion
- Dance icons (76px SVG on the dance cards) move through a short routine per dance, drawn by `app.js` with requestAnimationFrame. Movement only, never a colour change. Paused off screen and in hidden tabs.
- Hero video loop: muted, looping, plays only on screen (`app.js`). Four small 3:2 loops also exist (`.loops`).
- Sticker wiggle (3.2s loop, rotate -4 to 3 degrees) on the free-night sticker.
- Warm background drift on the hero (14s) and twinkle on the events page (4.5s).
- Transitions are 0.12 to 0.2s on hover and colour.
- Reduced motion: icons, sticker, drift and twinkle stop; video shows the poster with a play button; smooth scroll off.

## Rules
- Never dark backgrounds. White or soft yellow only. Black is for text, borders and icon lines. (The video tag has a black fallback behind the poster only.)
- Compact: tight sections, 44px touch targets, no oversized hero. Question card first.
- Modest corners: 7px, 11px on buttons. No pills except language flags and chips.
- One pink button per view. Yellow is a highlight, not a fill for big areas.
- Calm: Pauline asked for white and yellow with black text, easier to read than the old site.
- Keyboard focus: 2px black outline, 3px offset. Mobile nav menu opens as a list below 960px.