import {
  currentQuestion,
  initialQuizState,
  isLastQuestion,
  quizReducer,
  type QuizEvent,
  type QuizState,
} from './quizReducer';
import { makeQuestions } from './testUtils';

const run = (events: QuizEvent[], from: QuizState = initialQuizState) =>
  events.reduce(quizReducer, from);

// makeQuestion: respostas alternam false (ímpar) / true (par); a 1ª pergunta tem answer = false.
const questions = makeQuestions(3);

describe('quizReducer', () => {
  it('LOADED inicia na primeira pergunta', () => {
    const s = run([{ type: 'LOADED', questions }]);
    expect(s).toEqual({ status: 'answering', questions, index: 0, answers: [] });
    expect(currentQuestion(s)?.id).toBe('ini-001');
  });

  it('LOADED sem perguntas vai para empty', () => {
    expect(run([{ type: 'LOADED', questions: [] }])).toEqual({ status: 'empty' });
  });

  it('ANSWER registra a resposta e vai para o feedback', () => {
    const s = run([
      { type: 'LOADED', questions },
      { type: 'ANSWER', value: false, timeMs: 1234.4 },
    ]);
    expect(s.status).toBe('feedback');
    if (s.status !== 'feedback') return;
    expect(s.lastAnswer).toEqual({
      questionId: 'ini-001',
      category: 'fundamentos',
      given: false,
      correct: true,
      timedOut: false,
      timeMs: 1234,
    });
    expect(s.answers).toEqual([s.lastAnswer]);
  });

  it('ANSWER errado conta como erro', () => {
    const s = run([
      { type: 'LOADED', questions },
      { type: 'ANSWER', value: true, timeMs: 10 },
    ]);
    expect(s.status === 'feedback' && s.lastAnswer.correct).toBe(false);
  });

  it('TIMEOUT registra given=null, timedOut e erro (RN-08)', () => {
    const s = run([
      { type: 'LOADED', questions },
      { type: 'TIMEOUT', timeMs: 20_000 },
    ]);
    expect(s.status === 'feedback' && s.lastAnswer).toMatchObject({
      given: null,
      correct: false,
      timedOut: true,
      timeMs: 20_000,
    });
  });

  it('não deixa responder de novo durante o feedback (RN-10)', () => {
    const fb = run([
      { type: 'LOADED', questions },
      { type: 'ANSWER', value: false, timeMs: 10 },
    ]);
    expect(quizReducer(fb, { type: 'ANSWER', value: true, timeMs: 20 })).toBe(fb);
    expect(quizReducer(fb, { type: 'TIMEOUT', timeMs: 20 })).toBe(fb);
  });

  it('NEXT avança para a próxima pergunta', () => {
    const s = run([
      { type: 'LOADED', questions },
      { type: 'ANSWER', value: false, timeMs: 10 },
      { type: 'NEXT' },
    ]);
    expect(s.status).toBe('answering');
    expect(currentQuestion(s)?.id).toBe('ini-002');
    expect(isLastQuestion(s)).toBe(false);
  });

  it('NEXT na última pergunta termina com todas as respostas', () => {
    const s = run([
      { type: 'LOADED', questions },
      { type: 'ANSWER', value: false, timeMs: 10 },
      { type: 'NEXT' },
      { type: 'TIMEOUT', timeMs: 20_000 },
      { type: 'NEXT' },
      { type: 'ANSWER', value: false, timeMs: 10 },
    ]);
    expect(isLastQuestion(s)).toBe(true);
    const done = quizReducer(s, { type: 'NEXT' });
    expect(done.status).toBe('finished');
    if (done.status !== 'finished') return;
    expect(done.answers.map((a) => a.correct)).toEqual([true, false, true]);
    expect(currentQuestion(done)).toBeNull();
    expect(isLastQuestion(done)).toBe(false);
  });

  it('ignora eventos fora de ordem', () => {
    const loading = initialQuizState;
    expect(quizReducer(loading, { type: 'ANSWER', value: true, timeMs: 1 })).toBe(loading);
    expect(quizReducer(loading, { type: 'NEXT' })).toBe(loading);

    const answering = run([{ type: 'LOADED', questions }]);
    expect(quizReducer(answering, { type: 'NEXT' })).toBe(answering);
    expect(quizReducer(answering, { type: 'LOADED', questions })).toBe(answering);
  });

  it('ignora resposta quando o índice não aponta para uma pergunta', () => {
    const broken: QuizState = { status: 'answering', questions: [], index: 0, answers: [] };
    expect(quizReducer(broken, { type: 'ANSWER', value: true, timeMs: 1 })).toBe(broken);
  });

  it('não usa tempo negativo', () => {
    const s = run([
      { type: 'LOADED', questions },
      { type: 'ANSWER', value: false, timeMs: -3 },
    ]);
    expect(s.status === 'feedback' && s.lastAnswer.timeMs).toBe(0);
  });
});
