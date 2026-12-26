Run `python3 -m http.server 8765` from the repository root, then open
http://127.0.0.1:8765/tests/replies.html in a browser. The fixture runs automatically
and shows PASS or FAIL results when finished.

It uses the real content script and stylesheet, simulating X's feed-to-thread
navigation and asynchronous timeline replacement. It checks quote-first link
ordering, edit-history timestamps, nested quotes, reply placement, loading
feedback during remounts, and repeated expansion/closing with layout restoration.
It also retains Home rows after the route changes, mounts the original without
a list, delays reply hydration, and closes before the initial navigation commits.
Every animation frame is checked for false errors, feed rows in the replies
panel, and a missing preview during the page swap.

Open http://127.0.0.1:8765/tests/media.html to check photo dimensions in focused
posts, posts beside replies, and replies. It reproduces X's percentage-sized
carousel with absolutely positioned slides, which collapses with auto margins.
