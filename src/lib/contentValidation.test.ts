import avancado from '../../content/questions/avancado.json';
import iniciante from '../../content/questions/iniciante.json';
import intermediario from '../../content/questions/intermediario.json';
import type { Level } from '../features/quiz/types';
import { validateContent } from './contentValidation';

type Raw = Record<string, unknown>;

const PREFIX: Record<Level, string> = { iniciante: 'ini', intermediario: 'int', avancado: 'adv' };

/** Gera `count` perguntas válidas para o nível, alternando true/false. */
function makeLevel(level: Level, count = 10, trueCount = Math.ceil(count / 2)): Raw[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${PREFIX[level]}-${String(i + 1).padStart(3, '0')}`,
    level,
    category: 'fundamentos',
    statement: `Afirmação de teste número ${i + 1}.`,
    answer: i < trueCount,
    explanation: 'Explicação de teste com tamanho suficiente.',
    sourceUrl: 'https://code.claude.com/docs/en/overview',
  }));
}

function validFiles(): Record<Level, Raw[]> {
  return {
    iniciante: makeLevel('iniciante'),
    intermediario: makeLevel('intermediario'),
    avancado: makeLevel('avancado'),
  };
}

describe('validateContent', () => {
  it('aceita o conteúdo real em content/questions', () => {
    const { errors, questions } = validateContent({ iniciante, intermediario, avancado });
    expect(errors).toEqual([]);
    expect(questions).toHaveLength(30);
  });

  it('aceita um conjunto mínimo válido e aplica active = true por padrão', () => {
    const { errors, questions } = validateContent(validFiles());
    expect(errors).toEqual([]);
    expect(questions.every((q) => q.active)).toBe(true);
  });

  it('acusa id duplicado entre arquivos', () => {
    const files = validFiles();
    files.intermediario[0]!.id = 'ini-001';
    files.intermediario[0]!.level = 'iniciante';
    const { errors } = validateContent(files);
    expect(errors).toContainEqual(expect.stringMatching(/id duplicado "ini-001"/));
  });

  it('acusa id duplicado no mesmo arquivo', () => {
    const files = validFiles();
    files.avancado[1]!.id = 'adv-001';
    const { errors } = validateContent(files);
    expect(errors).toContainEqual(
      expect.stringMatching(/id duplicado "adv-001" em: avancado\.json\[0\].*avancado\.json\[1\]/),
    );
  });

  it('acusa categoria inválida', () => {
    const files = validFiles();
    files.iniciante[2]!.category = 'marketing';
    const { errors } = validateContent(files);
    expect(errors).toContainEqual(
      expect.stringMatching(/iniciante\.json\[2\] \(ini-003\) category: categoria inválida/),
    );
  });

  it('acusa nível com menos de 10 perguntas ativas', () => {
    const files = validFiles();
    files.avancado = makeLevel('avancado', 9);
    const { errors } = validateContent(files);
    expect(errors).toContainEqual(expect.stringMatching(/avancado\.json: 9 perguntas ativas/));
  });

  it('conta só as ativas para o mínimo', () => {
    const files = validFiles();
    files.iniciante[0]!.active = false;
    const { errors } = validateContent(files);
    expect(errors).toContainEqual(expect.stringMatching(/iniciante\.json: 9 perguntas ativas/));
  });

  it.each([
    [3, '30%'],
    [7, '70%'],
  ])('acusa proporção V/F fora de 35–65%% (%i de 10 true)', (trueCount, shown) => {
    const files = validFiles();
    files.intermediario = makeLevel('intermediario', 10, trueCount);
    const { errors } = validateContent(files);
    expect(errors).toContainEqual(
      expect.stringContaining(`intermediario.json: ${shown} das respostas ativas são "true"`),
    );
  });

  it.each([
    [7, 20], // 35%
    [13, 20], // 65%
  ])('aceita as bordas da proporção (%i de %i true)', (trueCount, count) => {
    const files = validFiles();
    files.iniciante = makeLevel('iniciante', count, trueCount);
    expect(validateContent(files).errors).toEqual([]);
  });

  it('acusa prefixo de id que não corresponde ao nível', () => {
    const files = validFiles();
    files.avancado[0]!.id = 'ini-900';
    const { errors } = validateContent(files);
    expect(errors).toContainEqual(expect.stringMatching(/id: o prefixo do id deve ser "adv-"/));
  });

  it('acusa level diferente do arquivo', () => {
    const files = validFiles();
    files.iniciante[0]!.level = 'avancado';
    files.iniciante[0]!.id = 'adv-900';
    const { errors } = validateContent(files);
    expect(errors).toContainEqual(
      expect.stringMatching(/level: "avancado" não corresponde ao arquivo iniciante\.json/),
    );
  });

  it.each([
    ['statement', 'curta', /statement: statement deve ter de 10 a 220/],
    ['statement', 'x'.repeat(221), /statement: statement deve ter de 10 a 220/],
    ['explanation', 'curta demais', /explanation: explanation deve ter de 20 a 600/],
    ['explanation', 'x'.repeat(601), /explanation: explanation deve ter de 20 a 600/],
    ['sourceUrl', 'http://code.claude.com/docs', /sourceUrl: sourceUrl deve ser uma URL https/],
    ['id', 'ini-1', /id: id deve seguir o padrão/],
    ['answer', 'sim', /answer:/],
    ['extra', 1, /Unrecognized key/],
  ])('acusa campo inválido: %s', (field, value, pattern) => {
    const files = validFiles();
    files.iniciante[0]![field] = value;
    const { errors } = validateContent(files);
    expect(errors).toContainEqual(expect.stringMatching(pattern));
  });

  it('aceita os limites de tamanho dos textos', () => {
    const files = validFiles();
    files.iniciante[0]!.statement = 'x'.repeat(220);
    files.iniciante[1]!.statement = 'x'.repeat(10);
    files.iniciante[2]!.explanation = 'x'.repeat(600);
    files.iniciante[3]!.explanation = 'x'.repeat(20);
    expect(validateContent(files).errors).toEqual([]);
  });

  it('acusa arquivo que não é um array', () => {
    const files: Record<Level, unknown> = { ...validFiles(), avancado: { id: 'adv-001' } };
    const { errors } = validateContent(files);
    expect(errors).toContain('avancado.json: o conteúdo deve ser um array de perguntas');
  });

  it('acusa item que não é objeto', () => {
    const files = validFiles() as Record<Level, unknown[]>;
    files.iniciante.push(null);
    const { errors } = validateContent(files);
    expect(errors).toContainEqual(expect.stringMatching(/^iniciante\.json\[10\] pergunta:/));
  });
});
