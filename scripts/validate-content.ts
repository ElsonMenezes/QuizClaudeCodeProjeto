// npm run content:validate — valida content/questions/*.json (PRD §8.1, CA-09).
// Sai com código 1 e mensagens claras quando algo está inválido.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { LEVELS, type Level } from '../src/features/quiz/types.ts';
import { validateContent } from '../src/lib/contentValidation.ts';

const contentDir = new URL('../content/questions/', import.meta.url);

async function readLevelFile(level: Level): Promise<{ data: unknown; error?: string }> {
  const path = fileURLToPath(new URL(`${level}.json`, contentDir));
  try {
    return { data: JSON.parse(await readFile(path, 'utf8')) as unknown };
  } catch (err) {
    return { data: undefined, error: `${level}.json: ${(err as Error).message}` };
  }
}

const entries = await Promise.all(LEVELS.map(async (l) => [l, await readLevelFile(l)] as const));
const readErrors = entries.flatMap(([, r]) => (r.error ? [r.error] : []));
const files = Object.fromEntries(entries.map(([l, r]) => [l, r.data])) as Record<Level, unknown>;

const { errors, questions } = validateContent(files);
const allErrors = [...readErrors, ...errors];

if (allErrors.length > 0) {
  console.error(`✗ Conteúdo inválido (${allErrors.length} erro(s)):`);
  for (const e of allErrors) console.error(`  - ${e}`);
  process.exit(1);
}

for (const level of LEVELS) {
  const active = questions.filter((q) => q.level === level && q.active);
  const trues = active.filter((q) => q.answer).length;
  console.log(`✓ ${level}: ${active.length} ativas (${trues} V / ${active.length - trues} F)`);
}
console.log(`✓ Conteúdo válido: ${questions.length} perguntas.`);
