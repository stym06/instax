# Chrome Web Store listing

## Name

Instax • X in focus

## Summary

One post at a time. Navigate X with arrow keys and keep your favorite shortcuts.

## Category and language

- Category: Functionality & UI.
- Language: English.

## Description

Read X with a little more focus.

Instax gives each post its own reading view. Move through your feed with the
arrow keys, open a separate replies panel, and keep using X's familiar actions.

- One post at a time in a dark reading view.
- Navigate with the arrow keys, J, and K.
- Open and close replies with the left and right arrow keys.
- Like, bookmark, reply, and repost from the keyboard.
- Play and pause videos with the space bar.
- Scroll long posts naturally. Press Escape to leave focused reading.

After installing, refresh X and click Reels below Home in X's left sidebar.

Instax runs locally. It has no analytics, account system, or external servers.
It works with X's existing page and controls. An X account may be required by
X to access feeds and replies. Instax is an independent project and is not
affiliated with X.

## Single purpose

Provide focused reading and keyboard navigation for posts and replies on X.

## Site access justification

The content script runs only on x.com and www.x.com to restyle the existing
timeline, identify the selected post, display its conversation, and connect
user-triggered shortcuts to X's own controls. All page processing happens
locally. No other sites are accessed, and no page content or user data is sent
to the developer or external servers.

## Data handling

Page content is processed locally to implement the reading view. No user data
is collected, retained, sold, or transmitted by the extension. No remote code
is used. The storage permission saves only whether Reels has been opened,
so the first-install New badge stays dismissed. This preference stays locally
in Chrome and is not sent anywhere.

## Links

- Homepage: https://github.com/stym06/instax
- Support: https://github.com/stym06/instax/issues
- Privacy: https://github.com/stym06/instax/blob/main/PRIVACY.md

## Assets

- ZIP: dist/instax-1.0.6.zip (build with `python3 scripts/package.py`).
- Store icon: icons/icon-128.png.
- Screenshots: store/screenshots/*.jpg (1280 × 800).
- Optional promotional tile: store/promo-small.png (440 × 280).

## Reviewer instructions

1. Install the extension and open https://x.com/home. Sign in to X if required.
2. Click Reels below Home in the left sidebar, then use the up and down arrows to move between posts.
3. Press the right arrow or click the arrow beside the post to open replies.
4. Press the left arrow to close replies and return to the selected feed post.
5. Press Escape to exit focused reading. No separate Instax account is required.
