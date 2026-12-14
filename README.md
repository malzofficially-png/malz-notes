![Notes by MALZ OFFICIAL](assets/banner.svg)

# Notes

Write and search private notes stored in this browser.

[Open live demo](https://malzofficially-png.github.io/malz-notes/) · [Mobile screenshot](https://malzofficially-png.github.io/malz-notes/screenshots/mobile.png) · [Build status](https://github.com/malzofficially-png/malz-notes/actions)

![Desktop screenshot from Chrome](https://malzofficially-png.github.io/malz-notes/screenshots/desktop.png)

## Features

- Export all notes to a JSON file, including notes hidden by the current search. If local storage is full, unsaved changes remain marked until the next successful save.
- Write a title or body to save a note automatically.
- Search across titles and text, select a result, or download it as a text file.
- Switch between light and dark themes. The browser remembers your choice.
- Use the same tool on a phone, tablet or desktop.

## Tech stack

HTML, CSS and JavaScript with localStorage and the Blob API. No build step is required.

## Installation

```sh
git clone https://github.com/malzofficially-png/malz-notes.git
cd malz-notes
python3 -m http.server 8000
```

Open [localhost](http://localhost:8000/) in a modern browser.

## Usage

Write a title or body to save a note automatically. Search across titles and text, select a result, or download it as a text file. Notes live in this browser's local storage without encryption. Export important work before clearing site data.

## Folder structure

| Path | Purpose |
| --- | --- |
| `index.html` | Accessible markup, search and social metadata |
| `css/` | Color themes, motion and responsive layout |
| `js/` | Interactions and application logic |
| `assets/` | Original SVG artwork, icon and banner |
| `tests/` | Node.js unit tests and Playwright browser checks |
| `.github/workflows/` | Tests and GitHub Pages deployment |
| `screenshots/` | Generated during deployment by headless Chrome |

## Tests and deployment

Run the unit tests with `node --test tests/*.test.cjs`. They use only Node.js.

Install Node.js 22 and Google Chrome. From the project root, run

```sh
npm install --no-save --ignore-scripts playwright-core@1.55.0
CHROME=$(command -v google-chrome) node tests/browser.cjs
```

Set `CHROME` to the local browser executable if it is installed elsewhere. The workflow checks four viewport widths and both themes. On a successful push to `main`, it deploys the app and screenshots to GitHub Pages with the source set to GitHub Actions.

## License and author

[MIT](LICENSE) · [MALZ OFFICIAL](https://github.com/malzofficially-png).
