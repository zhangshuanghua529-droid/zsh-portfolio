"""Prepare this static portfolio for a GitHub Pages origin and repository path.

Only index.html, assets, work, and .nojekyll become public build output.
No token, platform manifest, source archive, or dependency install is needed.
"""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit
import argparse
import re
import shutil

OLD_ORIGIN = 'https://zsh-frame-archive.autumnfrond8.chatgpt.site'
ROOT_REFERENCE = re.compile(r"(?P<lead>[\"'`\s,(])/(?P<kind>assets/|work/|#)")

class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = []

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        for name in ('href', 'src', 'poster'):
            if data.get(name):
                self.urls.append(data[name])
        for name in ('srcset', 'imagesrcset'):
            for entry in data.get(name, '').split(','):
                if entry.strip():
                    self.urls.append(entry.strip().split()[0])
        if tag == 'meta' and data.get('property') == 'og:image':
            self.urls.append(data['content'])

def validate(output, base_url):
    base = urlsplit(base_url)
    prefix = base.path.rstrip('/')
    pages = sorted(output.rglob('*.html'))
    failures = []
    checked = 0
    for page in pages:
        text = page.read_text(encoding='utf-8')
        if OLD_ORIGIN in text:
            failures.append(f'{page.relative_to(output)}: old host reference')
        parser = References()
        parser.feed(text)
        for value in parser.urls:
            url = urlsplit(value)
            if url.scheme in ('mailto', 'tel', 'data', 'blob') or value.startswith('#'):
                continue
            if url.netloc and url.netloc != base.netloc:
                continue
            path = unquote(url.path)
            if path.startswith('/'):
                if prefix and path != prefix and not path.startswith(prefix + '/'):
                    failures.append(f'{page.relative_to(output)}: outside base path {value}')
                    continue
                relative = path[len(prefix):].lstrip('/') if prefix else path.lstrip('/')
                target = output / relative
            else:
                target = page.parent / path
            if not target.is_file() and not (target / 'index.html').is_file():
                failures.append(f'{page.relative_to(output)}: missing {value}')
            checked += 1
    # Fonts are loaded from CSS; full-size lightbox stills are selected at runtime.
    for css in (output / 'assets').rglob('*.css'):
        text = css.read_text(encoding='utf-8')
        for value in re.findall(r'url\([\"\']?([^\)\"\']+)', text):
            if value.startswith(('data:', 'http:', 'https:', '#')):
                continue
            if value.startswith('/'):
                path = unquote(value)
                relative = path[len(prefix):].lstrip('/') if prefix else path.lstrip('/')
                target = output / relative
            else:
                target = css.parent / value
            if not target.is_file():
                failures.append(f'{css.relative_to(output)}: missing font or image {value}')
    script = (output / 'assets/site.js').read_text(encoding='utf-8')
    if prefix and "'/assets/" in script:
        failures.append('assets/site.js: unrebased runtime image path')
    if failures:
        raise RuntimeError('\n'.join(failures[:30]))
    return len(pages), checked

def prepare(source, output, base_url):
    source, output = source.resolve(), output.resolve()
    base_url = base_url.rstrip('/')
    base = urlsplit(base_url)
    if base.scheme not in ('https', 'http') or not base.netloc or base.query or base.fragment:
        raise ValueError('A complete Pages URL without query or fragment is required.')
    if output == source or source.is_relative_to(output):
        raise ValueError('The output must be a separate build directory.')
    if not (source / 'index.html').is_file():
        raise FileNotFoundError('index.html must be at the repository root.')
    if output.exists():
        if output.name != '_site':
            raise ValueError('Only an existing _site build directory may be replaced.')
        shutil.rmtree(output)
    output.mkdir(parents=True)
    shutil.copy2(source / 'index.html', output / 'index.html')
    for folder in ('assets', 'work'):
        shutil.copytree(source / folder, output / folder)
    (output / '.nojekyll').write_text('', encoding='utf-8')
    prefix = base.path.rstrip('/')
    for file in output.rglob('*'):
        if file.suffix.lower() not in ('.html', '.css', '.js'):
            continue
        text = file.read_text(encoding='utf-8')
        text = text.replace(OLD_ORIGIN, base_url)
        if prefix:
            text = ROOT_REFERENCE.sub(lambda m: m['lead'] + prefix + '/' + m['kind'], text)
            text = re.sub(r'([\"\'])/\1', lambda m: m[1] + prefix + '/' + m[1], text)
        file.write_text(text, encoding='utf-8')
    pages, references = validate(output, base_url)
    print(f'Prepared {pages} pages; checked {references} local references; base URL: {base_url}')

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--source', type=Path, default=Path('.'))
    parser.add_argument('--output', type=Path, default=Path('_site'))
    parser.add_argument('--base-url', required=True)
    args = parser.parse_args()
    prepare(args.source, args.output, args.base_url)
