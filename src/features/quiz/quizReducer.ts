// Máquina de estados da partida (PRD §12): loading → answering ⇄ feedback → finished.
// Pura: o QuizResult (id, horário) e os efeitos (progresso, gravação, navegação) ficam com quem
// observa o estado `finished` (ver `buildResult` em scoring.ts).
import type { AnswerRecord, Question } from './types';

export type QuizState =
  | { status: 'loading' }
  /** O nível não tem perguntas para sortear. */
  | { status: 'empty' }
  | { status: 'answering'; questions: Question[]; index: number; answers: AnswerRecord[] }
  | {
      status: 'feedback';
      questions: Question[];
      index: number;
      answers: AnswerRecord[];
      lastAnswer: AnswerRecord;
    }
  | { status: 'finished'; questions: Question[]; answers: AnswerRecord[] };

export type QuizEvent =
  | { type: 'LOADED'; questions: Question[] }
  | { type: 'ANSWER'; value: boolean; timeMs: number }
  | { type: 'TIMEOUT'; timeMs: number }
  | { type: 'NEXT' };

export const initialQuizState: QuizState = { status: 'loading' };

function record(question: Question, given: boolean | null, timeMs: number): AnswerRecord {
  return {
    questionId: question.id,
    category: question.category,
    given,
    correct: given === question.answer,
    timedOut: given === null,
    timeMs: Math.max(0, Math.round(timeMs)),
  };
}

/** Eventos fora de ordem são ignorados (ex.: responder de novo no feedback — RN-10). */
export function quizReducer(state: QuizState, event: QuizEvent): QuizState {
  switch (event.type) {
    case 'LOADED': {
      if (state.status !== 'loading') return state;
      if (event.questions.length === 0) return { status: 'empty' };
      return { status: 'answering', questions: event.questions, index: 0, answers: [] };
    }
    case 'ANSWER':
    case 'TIMEOUT': {
      if (state.status !== 'answering') return state;
      const question = state.questions[state.index];
      if (!question) return state;
      const given = event.type === 'ANSWER' ? event.value : null;
      const lastAnswer = record(question, given, event.timeMs);
      return {
        status: 'feedback',
        questions: state.questions,
        index: state.index,
        answers: [...state.answers, lastAnswer],
        lastAnswer,
      };
    }
    case 'NEXT': {
      if (state.status !== 'feedback') return state;
      if (state.index + 1 >= state.questions.length) {
        return { status: 'finished', questions: state.questions, answers: state.answers };
      }
      return {
        status: 'answering',
        questions: state.questions,
        index: state.index + 1,
        answers: state.answers,
      };
    }
  }
}

/** Pergunta em exibição (respondendo ou no feedback), ou `null`. */
export function currentQuestion(state: QuizState): Question | null {
  if (state.status !== 'answering' && state.status !== 'feedback') return null;
  return state.questions[state.index] ?? null;
}

export function isLastQuestion(state: QuizState): boolean {
  return (
    (state.status === 'answering' || state.status === 'feedback') &&
    state.index === state.questions.length - 1
  );
}
