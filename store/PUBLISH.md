# Publish Instax

Version 1.0.6 is packaged locally and has not been uploaded or submitted. The
last recorded dashboard status is version 1.0.4 pending review. The existing item ID is
`hcekiiloalabecnnpikgobiclhjaniha`; update that item for future versions rather
than creating another listing. See [SUBMISSION.md](SUBMISSION.md).

The ZIP is a Manifest V3 Chrome extension. The GitHub release provides a
download for manual installation; it is not a Chrome Web Store listing.

1. Run `python3 scripts/package.py` to build `dist/instax-1.0.6.zip`.
2. Open https://chrome.google.com/webstore/devconsole/ using the intended
   publisher account. Complete developer registration if required.
3. Open the existing Instax item and upload the new ZIP in its Package section.
   Use the updated text and reviewer instructions in LISTING.md.
4. Fill in the dashboard's privacy disclosures accurately: page processing
   is local; the extension does not collect user data or load remote code.
5. Complete any publisher/contact verification, then submit the item for
   review with public distribution selected.
6. After approval, add the actual Web Store listing URL to the README.

Registration, agreements, payment, and Google review must be completed in the
publisher's account. A Web Store listing is available only after approval.

Official instructions:
- https://developer.chrome.com/docs/webstore/register
- https://developer.chrome.com/docs/webstore/publish
- https://developer.chrome.com/docs/webstore/images
