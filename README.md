# thira-templates

Thai-first templates that look finished before you touch them. Each one is a single HTML file with no dependencies and no network requests: open it, edit it, host it anywhere.

| Template | What it is |
|---|---|
| [coffee-shop](templates/coffee-shop/index.html) | One-page site for a café. The shop's roller shutter opens and closes with the real opening hours. |
| [resume](templates/resume/index.html) | One-page A4 resume. The career timeline is drawn from the real dates, and time in each job is worked out for you. |
| [quotation](templates/quotation/index.html) | One-page A4 quotation. A tape measure shows how the price splits across the items; discount, 7% VAT, withholding tax, instalments and the total in Thai words are worked out for you. No editor yet: change the `QT` object in the file, then print to PDF. |

## Use a template

Open `templates/<name>/edit.html` in a browser. Click any text on the page to change it; everything else (opening hours and menu, or jobs and dates, plus colours and a photo) is in the side panel. Work is saved in that browser as you go. Then download:

- **HTML**: the finished page as one file. Open it in the editor again to keep changing it.
- **PDF**: the menu or the resume on A4, through the browser's print window.
- **PNG**: the menu or the resume as a picture; the coffee shop also makes a 1080 x 1350 storefront post.

Nothing is uploaded anywhere. To edit by hand instead, change the `SHOP` or `CV` object near the end of the template's `index.html`.

In the coffee shop, opening hours always follow Thai time. Add `?at=2026-12-26T20:00` to the page address to see it at another time.

## Work on a template

Edit `src/<name>.html` (the page) or `editor/<name>.html` (its editor; the parts every editor shares are in `editor/core/`), then run `node build.mjs`. It embeds the font and writes both into `templates/<name>/`.

The embedded font is [Thira Sans](https://github.com/thiraphat-ps-dev/thira-sans), under the SIL Open Font License (`fonts/OFL.txt`).
