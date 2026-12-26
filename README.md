# thira-templates

Thai-first templates that look finished before you touch them. Each one is a single HTML file with no dependencies and no network requests: open it, edit it, host it anywhere.

| Template | What it is |
|---|---|
| [coffee-shop](templates/coffee-shop/index.html) | One-page site for a café. The shop's roller shutter opens and closes with the real opening hours. |
| [resume](templates/resume/index.html) | One-page A4 resume. The career timeline is drawn from the real dates, and time in each job is worked out for you. No editor yet: change the `CV` object in the file, then print to PDF. |

## Use a template

Open `templates/coffee-shop/edit.html` in a browser. Click any text on the page to change it; hours, menu, colours, drinks, bakes and a photo of the shop are in the side panel. Work is saved in that browser as you go. Then download:

- **HTML**: the finished site as one file. Open it in the editor again to keep changing it.
- **PDF**: the menu on A4, through the browser's print window.
- **PNG**: a 1080 x 1350 storefront post, or the whole menu as a picture.

Nothing is uploaded anywhere. To edit by hand instead, change the `SHOP` object near the end of `templates/coffee-shop/index.html`.

Opening hours always follow Thai time. Add `?at=2026-12-26T20:00` to the page address to see it at another time.

## Work on a template

Edit `src/<name>.html` (the page) or `editor/<name>.html` (its editor), then run `node build.mjs`. It embeds the font and writes both into `templates/<name>/`.

The embedded font is [Thira Sans](https://github.com/thiraphat-ps-dev/thira-sans), under the SIL Open Font License (`fonts/OFL.txt`).
