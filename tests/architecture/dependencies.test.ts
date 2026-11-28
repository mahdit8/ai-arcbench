import { ok } from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { test } from 'node:test';
import ts from 'typescript';
import { profiles } from '../../tooling/profiles.ts';

const base = resolve(process.env.ARCBENCH_TEST_ROOT ?? '.');
const architectures = join(base, 'architectures');
const selected = process.env.ARCBENCH_TEST_PROFILE;
const chosen = profiles.filter(({ id }) => !selected || selected === id);
ok(chosen.length, 'Unknown backend profile.');

function filesUnder(path: string): string[] {
  return readdirSync(path, { withFileTypes: true }).flatMap(entry => {
    const child = join(path, entry.name);
    return entry.isDirectory() ? filesUnder(child) : entry.name.endsWith('.ts') ? [child] : [];
  });
}

function importsFrom(path: string) {
  const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
  const imports: string[] = [];
  function visit(node: ts.Node) {
    const specifier = (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) ? node.moduleSpecifier : undefined;
    if (specifier && ts.isStringLiteral(specifier)) imports.push(specifier.text);
    ts.forEachChild(node, visit);
  }
  visit(source);
  return imports;
}

for (const { id } of chosen) {
  test(id + ' respects its architecture boundaries', () => {
    const root = join(architectures, id);
    for (const file of filesUnder(root)) {
      const source = relative(root, file).split(sep);
      for (const imported of importsFrom(file)) {
        const target = imported.startsWith('.') ? resolve(dirname(file), imported) : imported;
        const inside = relative(root, target).split(sep);
        const sibling = target.startsWith(architectures + sep) && !target.startsWith(root + sep);
        const fail = source.join('/') + ' imports ' + imported;
        ok(!sibling, fail);

        if (id === 'layered' && source[0] === 'service.ts') {
          ok(inside[0] !== 'controller.ts' && inside[0] !== 'server.ts', fail);
        }
        if (id === 'layered' && source[0] === 'repository.ts') {
          ok(!['controller.ts', 'server.ts', 'service.ts'].includes(inside[0]), fail);
        }

        if (id === 'clean' && ['entities', 'use-cases'].includes(source[0])) {
          const internal = inside[0] === 'entities' || (source[0] === 'use-cases' && inside[0] === 'use-cases');
          ok(internal || target === join(base, 'specification/contract.ts'), fail);
        }
        if (id === 'hexagonal' && source[0] === 'core') {
          ok(inside[0] === 'core' || target === join(base, 'specification/contract.ts'), fail);
        }
        if (id === 'modular-monolith' && source[0] === 'modules' && inside[0] === 'modules' && source[1] !== inside[1]) {
          ok(inside[2] === 'index.ts' && inside.length === 3, fail);
        }
      }
    }
  });
}
