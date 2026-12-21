# Instax

A Chrome extension for reading X one post at a time, with keyboard navigation
and a separate replies panel.

## Install

1. Clone this repository.
2. Open `chrome://extensions` and enable Developer mode.
3. Choose **Load unpacked** and select this folder.
4. Open or refresh X, then click **Reels** at the bottom of the page.

After updating the extension, reload it on the Extensions page and refresh X.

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
and `content.css` directly on X. The extension adapts X's existing page elements,
so changes to X's layout may require updates here.

Run `node --check content.js` for a syntax check. See
[tests/README.md](tests/README.md) for the browser regression fixture.
