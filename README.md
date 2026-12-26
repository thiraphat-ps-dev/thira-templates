# thira-templates

Thai-first templates that look finished before you touch them. Each one is a single HTML file with no dependencies and no network requests: open it, edit it, host it anywhere.

| Template | What it is |
|---|---|
| [coffee-shop](templates/coffee-shop/index.html) | One-page site for a café. The shop's roller shutter opens and closes with the real opening hours. |

## Use a template

Copy `templates/<name>/index.html`. In the coffee shop, the `SHOP` object near the end holds the name, address, phone, hours, menu and bakes; the colours are the variables at the top of the `<style>` block. The headline, intro and seating details are plain HTML.

Opening hours always follow Thai time. Add `?at=2026-12-26T20:00` to the address to see the page at another time.

## Work on a template

Edit `src/<name>.html`, then run `node build.mjs`. It embeds the font and writes `templates/<name>/index.html`.

The embedded font is [Thira Sans](https://github.com/thiraphat-ps-dev/thira-sans), under the SIL Open Font License (`fonts/OFL.txt`).
