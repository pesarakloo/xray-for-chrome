#!/usr/bin/env python3
"""Build the Chrome Web Store ZIP and, when requested, the GitHub source ZIP."""
from pathlib import Path
import argparse
import hashlib
import json
import stat
import subprocess
import zipfile

root = Path(__file__).resolve().parents[1]
extension = root / 'extension'
manifest = json.loads((extension / 'manifest.json').read_text(encoding='utf-8'))
package = json.loads((root / 'package.json').read_text(encoding='utf-8'))
assert manifest['version'] == package['version'], 'Version mismatch'
assert manifest['default_locale'] == 'en'
assert not manifest.get('host_permissions'), 'Host access must remain optional'
assert manifest['optional_host_permissions'] == ['https://*/*']
for path in [manifest['background']['service_worker'], manifest['action']['default_popup'], *manifest['icons'].values(), 'privacy.html']:
    assert (extension / path).is_file(), f'Missing extension file: {path}'
for language in ['en', 'fa', 'ru', 'zh_CN']:
    messages = json.loads((extension / '_locales' / language / 'messages.json').read_text(encoding='utf-8'))
    assert 0 < len(messages['appDescription']['message']) <= 132

# Keep the existing key for unpacked upgrades. The store assigns its own identity.
store_manifest = {k: v for k, v in manifest.items() if k != 'key'}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output', type=Path, help='Destination ZIP path (defaults to next to the project folder).')
parser.add_argument('--github-output', type=Path, help='Also archive the checked-out commit for GitHub.')
args = parser.parse_args()
archive_prefix = f"AniVPN_for_Chrome_{manifest['version']}"
target = (args.output or root.parent / f'{archive_prefix}_Chrome_Web_Store.zip').resolve()
if target == extension or extension in target.parents:
    parser.error('The output must be outside the extension folder.')
github_target = args.github_output.resolve() if args.github_output else None
if github_target:
    if github_target in {target, extension} or extension in github_target.parents:
        parser.error('The GitHub output must have its own path outside the extension folder.')
    if subprocess.run(['git', 'diff', '--quiet', 'HEAD', '--'], cwd=root).returncode:
        parser.error('Commit the release files before building a GitHub source ZIP.')
    status = subprocess.check_output(['git', 'ls-files', '--others', '--exclude-standard', 'extension'], cwd=root)
    if status:
        parser.error('Untracked extension files would make the store and GitHub packages differ.')
target.parent.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(target, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for source in sorted(extension.rglob('*')):
        if not source.is_file():
            continue
        relative = source.relative_to(extension).as_posix()
        assert not source.is_symlink(), f'Unexpected symlink: {relative}'
        data = source.read_bytes()
        if relative == 'manifest.json':
            data = (json.dumps(store_manifest, ensure_ascii=False, indent=2) + '\n').encode('utf-8')
        info = zipfile.ZipInfo(relative, (2026, 10, 3, 0, 0, 0))
        info.create_system = 3
        info.external_attr = (stat.S_IFREG | 0o644) << 16
        info.compress_type = zipfile.ZIP_DEFLATED
        archive.writestr(info, data)
with zipfile.ZipFile(target) as archive:
    assert archive.testzip() is None
    assert 'manifest.json' in archive.namelist()
    assert 'key' not in json.loads(archive.read('manifest.json'))
digest = hashlib.sha256(target.read_bytes()).hexdigest()
print(f'{target}: {target.stat().st_size} bytes; SHA-256 {digest}')

if github_target:
    version = manifest['version']
    prefix = f'{archive_prefix}/'
    github_target.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ['git', 'archive', '--format=zip', f'--prefix={prefix}', f'--output={github_target}', 'HEAD'],
        cwd=root,
        check=True,
    )
    with zipfile.ZipFile(github_target) as archive:
        assert archive.testzip() is None
        assert json.loads(archive.read(prefix + 'extension/manifest.json'))['version'] == version
    print(f'{github_target}: {github_target.stat().st_size} bytes; SHA-256 {hashlib.sha256(github_target.read_bytes()).hexdigest()}')
