// Lê e valida content/questions/*.json. Usado por validate-content.ts e seed.ts.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { LEVELS, type Level } from '../../src/features/quiz/types.ts';
import { validateContent, type ContentReport } from '../../src/lib/contentValidation.ts';

const contentDir = new URL('../../content/questions/', import.meta.url);

async function readLevelFile(level: Level): Promise<{ data: unknown; error?: string }> {
  const path = fileURLToPath(new URL(`${level}.json`, contentDir));
  try {
    return { data: JSON.parse(await readFile(path, 'utf8')) as unknown };
  } catch (err) {
    return { data: undefined, error: `${level}.json: ${(err as Error).message}` };
  }
}

export async function readAndValidateContent(): Promise<ContentReport> {
  const entries = await Promise.all(LEVELS.map(async (l) => [l, await readLevelFile(l)] as const));
  const readErrors = entries.flatMap(([, r]) => (r.error ? [r.error] : []));
  const files = Object.fromEntries(entries.map(([l, r]) => [l, r.data])) as Record<Level, unknown>;
  const report = validateContent(files);
  return { ...report, errors: [...readErrors, ...report.errors] };
}

export function printErrorsAndExit(errors: string[]): never {
  console.error(`✗ Conteúdo inválido (${errors.length} erro(s)):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
