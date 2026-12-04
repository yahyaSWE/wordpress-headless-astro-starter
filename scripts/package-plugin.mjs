// Packages wordpress/plugins/<name> into wordpress/build/<name>.zip for
// upload via wp-admin → Plugins → Upload Plugin.
//
// Uses Python's zipfile so entry paths always use "/" separators. Windows'
// Compress-Archive writes "\" separators, which WordPress on Linux extracts as
// literal file names ("Plugin file does not exist").
//
// Usage: npm run package:plugin [-- <plugin-name>]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const name = process.argv[2] ?? 'headless-integration';
const root = resolve(import.meta.dirname, '..');
const source = join(root, 'wordpress', 'plugins', name);
const buildDir = join(root, 'wordpress', 'build');
const target = join(buildDir, `${name}.zip`);

if (!existsSync(join(source, `${name}.php`))) {
  console.error(`Plugin not found: ${source}`);
  process.exit(1);
}

mkdirSync(buildDir, { recursive: true });
rmSync(target, { force: true });

const python = `
import os, sys, zipfile
source, target, name = sys.argv[1], sys.argv[2], sys.argv[3]
with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED) as zf:
    for folder, _, files in os.walk(source):
        for file in sorted(files):
            path = os.path.join(folder, file)
            rel = os.path.relpath(path, source).replace(os.sep, '/')
            zf.write(path, f'{name}/{rel}')
with zipfile.ZipFile(target) as zf:
    names = zf.namelist()
    bad = [n for n in names if '\\\\' in n or not n.startswith(name + '/')]
    if bad:
        sys.exit('Invalid entries: ' + ', '.join(bad))
    print('\\n'.join(names))
`;

const pythonCommand = process.platform === 'win32' ? 'python' : 'python3';
const output = execFileSync(pythonCommand, ['-c', python, source, target, name], { encoding: 'utf8' });
console.log(`Created ${target}\n${output}`);
