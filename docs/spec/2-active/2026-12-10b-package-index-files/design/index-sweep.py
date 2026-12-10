"""Derives each package's index files from the cross-package imports, and
rewrites those imports to go through them.

Run from the repo root:
  python3 <this file> list    prints every index file the imports call for
  python3 <this file> write   writes them, replacing any index already there
  python3 <this file> sweep   rewrites cross-package imports to the indexes

Both read the imports as they stand, following re-exports to the file that
defines each name, so they give the same lists before the sweep and after it.
testUtils is neither read nor rewritten, and models are imported by path.
"""

import os
import re
import sys
from collections import defaultdict

SRC = 'src'
SKIPPED_PACKAGE = 'testUtils'
IMPORT = re.compile(r"^(import|export)\s+\{([^}]*)\}\s*from\s+'(\.[^']*)'\n?", re.M | re.S)
LOCAL_EXPORT = re.compile(
    r'^export\s+(?:default\s+)?(?:abstract\s+)?(?:class|interface|type|const|function|enum|let)\s+(\w+)',
    re.M,
)
BARE_EXPORT = re.compile(r'^export\s+\{([^}]*)\}\s*$', re.M)


def package_of(path):
    parts = path.split('/')
    return 'main' if len(parts) == 2 else parts[1]


def resolve(folder, specifier):
    base = os.path.normpath(os.path.join(folder, specifier))
    for candidate in (base + '.ts', base + '.tsx', base + '/index.ts'):
        if os.path.isfile(candidate):
            return candidate
    raise SystemExit(f'cannot resolve {specifier} from {folder}')


def names_in(clause):
    return [n.strip() for n in clause.split(',') if n.strip()]


def origin_of(name, path):
    """The file that defines name, following re-exports from path."""
    text = open(path).read()
    if name in LOCAL_EXPORT.findall(text):
        return path
    folder = os.path.dirname(path)
    for match in IMPORT.finditer(text):
        if name in names_in(match.group(2)):
            return origin_of(name, resolve(folder, match.group(3)))
    raise SystemExit(f'{name} is not exported by {path}')


def source_files():
    for root, _, files in os.walk(SRC):
        for file in sorted(files):
            path = os.path.join(root, file)
            if re.search(r'\.tsx?$', file) and package_of(path) != SKIPPED_PACKAGE:
                yield path


def is_index(path):
    return os.path.basename(path) == 'index.ts'


def crosses_package(path, target):
    return package_of(target) not in (package_of(path), SKIPPED_PACKAGE)


def entry_folder(origin):
    """The folder a reader outside the package imports origin from, or None for a model."""
    if '/models/' in origin:
        return None
    package_root = os.path.join(SRC, package_of(origin))
    views = os.path.join(package_root, 'views')
    return views if origin.startswith(views + '/') else package_root


def cross_package_names():
    """Each origin file outside a models folder, with the names imported from it across packages."""
    names = defaultdict(set)
    for path in source_files():
        if is_index(path):
            continue
        for match in IMPORT.finditer(open(path).read()):
            target = resolve(os.path.dirname(path), match.group(3))
            if not crosses_package(path, target):
                continue
            for name in names_in(match.group(2)):
                origin = origin_of(name, target)
                if entry_folder(origin):
                    names[origin].add(name)
    return names


def index_entries():
    """Each index file, mapped to its re-exports: specifier to names."""
    entries = defaultdict(lambda: defaultdict(set))
    for origin, names in cross_package_names().items():
        folder = os.path.dirname(origin)
        specifier = './' + os.path.splitext(os.path.basename(origin))[0]
        while True:
            entries[os.path.join(folder, 'index.ts')][specifier] |= names
            if folder == entry_folder(origin):
                break
            specifier = './' + os.path.basename(folder)
            folder = os.path.dirname(folder)
    return entries


def render_export(specifier, names):
    return f"export {{ {', '.join(sorted(names))} }} from '{specifier}'\n"


def list_indexes(write):
    for index, specifiers in sorted(index_entries().items()):
        content = render_index_in(index, specifiers)
        if write:
            open(index, 'w').write(content)
        else:
            print(f'== {index}\n{content}')


def render_index_in(index, specifiers):
    folder = os.path.dirname(index)
    files = sorted(s for s in specifiers if not os.path.isdir(os.path.join(folder, s)))
    folders = sorted(s for s in specifiers if s not in files)
    return ''.join(render_export(s, specifiers[s]) for s in files + folders)


def specifier_between(path, target):
    relative = os.path.relpath(target, os.path.dirname(path))
    return relative if relative.startswith('.') else './' + relative


def entry_specifier(path, origin):
    folder = entry_folder(origin)
    return specifier_between(path, folder or os.path.splitext(origin)[0])


def sweep_file(path):
    text = open(path).read()
    merged = defaultdict(list)
    first_statement = {}
    for match in IMPORT.finditer(text):
        target = resolve(os.path.dirname(path), match.group(3))
        if match.group(1) != 'import' or not crosses_package(path, target):
            continue
        for name in names_in(match.group(2)):
            specifier = entry_specifier(path, origin_of(name, target))
            if name not in merged[specifier]:
                merged[specifier].append(name)
            first_statement.setdefault(specifier, match.start())
    if not merged:
        return False
    open(path, 'w').write(rewrite(text, path, merged, first_statement))
    return True


def rewrite(text, path, merged, first_statement):
    pieces, cursor = [], 0
    for match in IMPORT.finditer(text):
        target = resolve(os.path.dirname(path), match.group(3))
        if match.group(1) != 'import' or not crosses_package(path, target):
            continue
        pieces.append(text[cursor:match.start()])
        for specifier, start in first_statement.items():
            if start == match.start():
                pieces.append(f"import {{ {', '.join(merged[specifier])} }} from '{specifier}'\n")
        cursor = match.end()
    pieces.append(text[cursor:])
    return ''.join(pieces)


def sweep():
    changed = [path for path in source_files() if not is_index(path) and sweep_file(path)]
    print('\n'.join(changed))


if __name__ == '__main__':
    mode = sys.argv[1] if len(sys.argv) > 1 else 'list'
    if mode == 'sweep':
        sweep()
    else:
        list_indexes(write=mode == 'write')
