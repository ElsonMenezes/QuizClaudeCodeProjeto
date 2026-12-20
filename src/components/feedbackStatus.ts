import { texts } from '../content/texts';
import type { AnswerRecord } from '../features/quiz/types';

/** Correto! / Incorreto / Tempo esgotado (RF-04). */
export function feedbackStatus(answer: AnswerRecord): string {
  if (answer.timedOut) return texts.feedback.timedOut;
  return answer.correct ? texts.feedback.correct : texts.feedback.incorrect;
}
