import { useEffect, useEffectEvent, useReducer, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';

import { AnswerButtons } from '../components/AnswerButtons';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { FeedbackPanel } from '../components/FeedbackPanel';
import { feedbackStatus } from '../components/feedbackStatus';
import { QuestionCard } from '../components/QuestionCard';
import { QuizProgress } from '../components/QuizProgress';
import { TimerBar } from '../components/TimerBar';
import { buttonPrimary, buttonSecondary } from '../components/ui';
import { texts } from '../content/texts';
import { drawQuestions } from '../features/quiz/draw';
import { isUnlocked } from '../features/quiz/progression';
import {
  currentQuestion,
  initialQuizState,
  isLastQuestion,
  quizReducer,
} from '../features/quiz/quizReducer';
import { buildResult } from '../features/quiz/scoring';
import { TIMER_DURATION_MS, type Level } from '../features/quiz/types';
import { useTimer } from '../features/quiz/useTimer';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { save as saveAttempt } from '../lib/attemptsRepo';
import { getActiveByLevel } from '../lib/questionsRepo';
import { LevelSchema } from '../lib/schemas';
import { useAppState } from '../state/appState';
import { NotFoundPage } from './NotFoundPage';
import { LOCKED_NOTICE } from './quizNotices';

export function QuizPage() {
  const { nivel } = useParams();
  const { progress } = useAppState();
  const parsed = LevelSchema.safeParse(nivel);

  if (!parsed.success) return <NotFoundPage />;
  if (!isUnlocked(progress, parsed.data)) {
    return <Navigate to="/" replace state={{ notice: LOCKED_NOTICE }} />;
  }
  // `key` garante uma partida nova ao trocar de nível pela URL.
  return <QuizGame key={parsed.data} level={parsed.data} />;
}

function isInteractive(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest('button, a, input, select, textarea') !== null;
}

function QuizGame({ level }: { level: Level }) {
  const { settings, completeGame, clearLastGame } = useAppState();
  const navigate = useNavigate();
  const levelName = texts.levels[level].name;
  useDocumentTitle(texts.quiz.documentTitle(levelName));

  // Mudar o cronômetro nas configurações só vale para a próxima partida (RF-07).
  const [timerMode] = useState(settings.timerMode);
  const durationMs = TIMER_DURATION_MS[timerMode];

  const [state, dispatch] = useReducer(quizReducer, initialQuizState);
  const [confirmExit, setConfirmExit] = useState(false);
  const startedAtRef = useRef(0);
  const finishedRef = useRef(false);
  const questionRef = useRef<HTMLDivElement>(null);

  const question = currentQuestion(state);
  const isLast = isLastQuestion(state);

  // Carrega e sorteia as perguntas (RN-03).
  useEffect(() => {
    let cancelled = false;
    clearLastGame();
    void getActiveByLevel(level).then((pool) => {
      if (cancelled) return;
      startedAtRef.current = Date.now();
      dispatch({ type: 'LOADED', questions: drawQuestions(pool) });
    });
    return () => {
      cancelled = true;
    };
  }, [level, clearLastGame]);

  const timer = useTimer({
    durationMs,
    running: state.status === 'answering' && !confirmExit,
    resetKey: question?.id,
    onExpire: () => dispatch({ type: 'TIMEOUT', timeMs: durationMs ?? 0 }),
  });

  const answer = (value: boolean) =>
    dispatch({ type: 'ANSWER', value, timeMs: timer.getElapsedMs() });
  const next = () => dispatch({ type: 'NEXT' });

  // Foco na nova pergunta ao avançar (o painel de feedback some e levaria o foco junto).
  const questionIndex = state.status === 'answering' ? state.index : -1;
  useEffect(() => {
    if (questionIndex > 0) questionRef.current?.focus();
  }, [questionIndex]);

  // Atalhos V, F e Enter (RNF-02). Enter sobre um botão ou link fica com o comportamento nativo,
  // para não avançar duas vezes.
  const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
    if (confirmExit || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
    // Com um diálogo aberto (ex.: Configurações), as teclas pertencem a ele.
    if (document.querySelector('dialog[open]')) return;
    const key = e.key.toLowerCase();
    if (state.status === 'answering' && (key === 'v' || key === 'f')) {
      e.preventDefault();
      answer(key === 'v');
    } else if (state.status === 'feedback' && key === 'enter' && !isInteractive(e.target)) {
      e.preventDefault();
      next();
    }
  });
  useEffect(() => {
    const handler = (e: KeyboardEvent) => onKeyDown(e);
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Fim da partida: resultado, progresso e navegação (PRD §12). O ref evita repetir no StrictMode.
  useEffect(() => {
    if (state.status !== 'finished' || finishedRef.current) return;
    finishedRef.current = true;
    const result = buildResult({
      clientAttemptId: crypto.randomUUID(),
      level,
      timerMode,
      answers: state.answers,
      durationMs: Date.now() - startedAtRef.current,
      playedAt: new Date().toISOString(),
    });
    completeGame(result);
    // Grava no Supabase em segundo plano; a tela de resultado não espera (PRD §9.3).
    void saveAttempt(result);
    navigate('/resultado', { replace: true });
  }, [state, level, timerMode, completeGame, navigate]);

  const header = (
    <div className="flex items-center justify-between gap-4">
      <h1 className="text-[1.5rem] font-extrabold tracking-tight type-wide">
        {texts.quiz.levelLabel(levelName)}
      </h1>
      {(state.status === 'answering' || state.status === 'feedback') && (
        <button type="button" onClick={() => setConfirmExit(true)} className={buttonSecondary}>
          {texts.quiz.exit}
        </button>
      )}
    </div>
  );

  if (state.status === 'empty') {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <p>{texts.quiz.empty}</p>
        <Link to="/" className={`${buttonPrimary} self-start`}>
          {texts.quiz.backHome}
        </Link>
      </div>
    );
  }

  if (!question || (state.status !== 'answering' && state.status !== 'feedback')) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <p role="status" className="text-muted">
          {texts.quiz.loading}
        </p>
      </div>
    );
  }

  const lastAnswer = state.status === 'feedback' ? state.lastAnswer : null;

  return (
    <div className="flex flex-col gap-7">
      {header}
      <QuizProgress
        current={state.index + 1}
        total={state.questions.length}
        answered={state.answers.length}
      />
      {durationMs !== null && (
        <TimerBar remainingMs={timer.remainingMs ?? durationMs} durationMs={durationMs} />
      )}
      <QuestionCard ref={questionRef} question={question} />
      <div className="flex flex-col gap-3">
        <AnswerButtons
          disabled={state.status !== 'answering'}
          selected={lastAnswer?.given}
          onAnswer={answer}
        />
        <p className="text-[0.9375rem] text-muted type-narrow">{texts.quiz.shortcutsHint}</p>
      </div>

      {/* Região viva sempre presente: anuncia o status do feedback (CA-03). */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {lastAnswer ? feedbackStatus(lastAnswer) : ''}
      </p>
      {lastAnswer && (
        <FeedbackPanel question={question} answer={lastAnswer} isLast={isLast} onNext={next} />
      )}

      <ConfirmDialog
        open={confirmExit}
        title={texts.quiz.exitDialog.title}
        message={texts.quiz.exitDialog.message}
        confirmLabel={texts.quiz.exitDialog.confirm}
        cancelLabel={texts.quiz.exitDialog.cancel}
        onConfirm={() => navigate('/')}
        onCancel={() => setConfirmExit(false)}
      />
    </div>
  );
}
