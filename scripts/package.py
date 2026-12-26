#!/usr/bin/env python3
"""Build a reproducible, runtime-only Chrome extension ZIP using the standard library."""
import json
import struct
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
manifest = json.loads((ROOT / 'manifest.json').read_text())
assert manifest['manifest_version'] == 3, 'Manifest V3 is required'
files = {'manifest.json', *manifest['icons'].values()}
if manifest.get('background', {}).get('service_worker'):
    files.add(manifest['background']['service_worker'])
for script in manifest['content_scripts']:
    files.update(script.get('js', []))
    files.update(script.get('css', []))
for name in files:
    path = ROOT / name
    assert path.resolve().is_relative_to(ROOT), f'Path escapes the extension: {name}'
    assert path.is_file(), f'Missing extension asset: {name}'
for size, name in manifest['icons'].items():
    data = (ROOT / name).read_bytes()
    assert data[:8] == b'\x89PNG\r\n\x1a\n', f'Icon is not PNG: {name}'
    assert struct.unpack('>II', data[16:24]) == (int(size), int(size)), f'Wrong icon dimensions: {name}'

output = ROOT / 'dist' / f"instax-{manifest['version']}.zip"
output.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(output, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for name in sorted(files):
        info = zipfile.ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o100644 << 16
        archive.writestr(info, (ROOT / name).read_bytes())
with zipfile.ZipFile(output) as archive:
    assert archive.testzip() is None, 'Corrupt package'
    assert set(archive.namelist()) == files, 'Unexpected package contents'
print(f'{output} ({output.stat().st_size:,} bytes; {len(files)} files)')

store_files = ['PRIVACY.md', 'store/LISTING.md', 'store/PUBLISH.md',
               'icons/icon-128.png', 'store/promo-small.png',
               'store/screenshots/focused-reading.jpg', 'store/screenshots/replies-panel.jpg']
store_output = output.with_name(f"instax-store-assets-{manifest['version']}.zip")
with zipfile.ZipFile(store_output, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for name in sorted(store_files):
        info = zipfile.ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o100644 << 16
        archive.writestr(info, (ROOT / name).read_bytes())
print(f'{store_output} ({store_output.stat().st_size:,} bytes; store submission assets)')
