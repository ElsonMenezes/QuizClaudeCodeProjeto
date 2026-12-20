// npm run content:validate — valida content/questions/*.json (PRD §8.1, CA-09).
// Sai com código 1 e mensagens claras quando algo está inválido.
import { LEVELS } from '../src/features/quiz/types.ts';
import { printErrorsAndExit, readAndValidateContent } from './lib/readContent.ts';

const { errors, questions } = await readAndValidateContent();
if (errors.length > 0) printErrorsAndExit(errors);

for (const level of LEVELS) {
  const active = questions.filter((q) => q.level === level && q.active);
  const trues = active.filter((q) => q.answer).length;
  console.log(`✓ ${level}: ${active.length} ativas (${trues} V / ${active.length - trues} F)`);
}
console.log(`✓ Conteúdo válido: ${questions.length} perguntas.`);
