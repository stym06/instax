# Instax

A Chrome extension for reading X one post at a time, with keyboard navigation
and a separate replies panel.

## Install

Download the extension ZIP from [GitHub Releases](https://github.com/stym06/instax/releases/latest)
and unzip it, or clone this repository. This is a manual installation; the
Chrome Web Store listing is not yet published.

Version **1.0.4 was submitted for Chrome Web Store review on December 21, 2026**.
It is set to publish automatically after approval. See
[submission details](store/SUBMISSION.md).

1. Unzip the downloaded extension, or clone this repository.
2. Open `chrome://extensions` and enable Developer mode.
3. Choose **Load unpacked** and select this folder.
4. Open or refresh X, then click **Reels** below Home in X's left sidebar.
   In focused reading, **Exit reels** and the post controls appear at the bottom.
   New installations show a **New** badge until Reels is opened for the first time.

After updating the extension, reload it on the Extensions page and refresh X.

## Screenshots

### Focused reading

![Instax focused reading on X](docs/screenshots/focused-reading.jpg)

### Replies beside the selected post

![Instax replies panel on X](docs/screenshots/replies-panel.jpg)

## Controls

| Key | Action |
| --- | --- |
| ↑ / K | Previous post |
| ↓ / J | Next post |
| → | Open replies |
| ← | Close replies |
| L | Like or unlike |
| B | Bookmark or remove bookmark |
| R | Reply |
| T | Repost |
| Space | Play or pause video |
| Esc | Close replies or exit focused reading |

Shortcuts pause while typing or using a dialog or menu. The mouse wheel scrolls
long posts and moves between posts at their boundaries.

## Development

There is no build step or package installation. The manifest loads `content.js`
and `content.css` directly on X. `background.js` initializes the first-install
badge preference in Chrome's local extension storage. The extension adapts X's existing page elements,
so changes to X's layout may require updates here.

Run `node --check content.js` for a syntax check. See
[tests/README.md](tests/README.md) for the browser regression fixture.

Build a runtime-only extension ZIP with `python3 scripts/package.py`. Recreate
the original icons and promotional tile with
`uv run scripts/render-assets.py` (Pillow is used only for rendering these assets).

See [store/PUBLISH.md](store/PUBLISH.md) for the Web Store submission package
and [PRIVACY.md](PRIVACY.md) for data handling details.
