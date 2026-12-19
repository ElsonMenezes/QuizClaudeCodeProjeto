// TODOS os textos da interface (pt-BR). Nenhum texto de UI fora deste arquivo (RNF-08).
import type { Category, Level, TimerMode } from '../features/quiz/types';
import type { Theme } from '../lib/schemas';
import type { ResultBand } from '../features/quiz/scoring';

export const REPO_URL = 'https://github.com/ElsonMenezes/QuizClaudeCodeProjeto';

export const texts = {
  app: {
    name: 'Quiz Claude Code',
    tagline: 'Verdadeiro ou falso',
    skipToContent: 'Pular para o conteúdo',
    homeLink: 'Quiz Claude Code — página inicial',
  },

  levels: {
    iniciante: {
      name: 'Iniciante',
      description: 'O que é o Claude Code, para que serve e quais os benefícios.',
    },
    intermediario: {
      name: 'Intermediário',
      description: 'Configuração, CLAUDE.md, permissões e fluxos do dia a dia.',
    },
    avancado: {
      name: 'Avançado',
      description: 'Hooks, subagents, MCP e skills.',
    },
  } satisfies Record<Level, { name: string; description: string }>,

  categories: {
    fundamentos: 'Fundamentos',
    negocio: 'Negócio',
    configuracao: 'Configuração',
    hooks: 'Hooks',
    subagents: 'Subagents',
    mcp: 'MCP',
    skills: 'Skills',
    'boas-praticas': 'Boas práticas',
  } satisfies Record<Category, string>,

  home: {
    documentTitle: 'Quiz Claude Code — Verdadeiro ou Falso',
    title: 'Quiz Claude Code',
    intro:
      'Teste e aprenda sobre o Claude Code em afirmações de verdadeiro ou falso. Cada resposta vem com uma explicação e um link para a documentação oficial.',
    levelsHeading: 'Escolha um nível',
    lockedNotice:
      'Esse nível ainda está bloqueado. Faça 70% ou mais no nível anterior para liberá-lo.',
    dismissNotice: 'Fechar aviso',
    locked: 'Bloqueado',
    lockedHint: 'Faça 70% ou mais no nível anterior',
    bestScore: (pct: number) => `Melhor nota: ${pct}%`,
    noScoreYet: 'Ainda não jogado',
    play: 'Jogar',
    playLevel: (level: string) => `Jogar o nível ${level}`,
  },

  quiz: {
    documentTitle: (level: string) => `Nível ${level} — Quiz Claude Code`,
    levelLabel: (level: string) => `Nível ${level}`,
    loading: 'Carregando perguntas…',
    empty: 'Não há perguntas disponíveis para este nível no momento.',
    backHome: 'Voltar ao início',
    progress: (n: number, total: number) => `Pergunta ${n} de ${total}`,
    categoryLabel: 'Categoria',
    true: 'Verdadeiro',
    false: 'Falso',
    answersGroup: 'Sua resposta',
    shortcutsHint: 'Atalhos: V para Verdadeiro, F para Falso, Enter para avançar.',
    exit: 'Sair',
    timerLabel: 'Tempo restante',
    secondsLeft: (s: number) => `${s}s`,
    timerAnnouncement: (s: number) => `${s} segundos restantes`,
    exitDialog: {
      title: 'Sair da partida?',
      message: 'Sua partida não será salva.',
      confirm: 'Sair',
      cancel: 'Continuar jogando',
    },
  },

  feedback: {
    correct: 'Correto!',
    incorrect: 'Incorreto',
    timedOut: 'Tempo esgotado',
    correctAnswer: (answer: string) => `Resposta correta: ${answer}`,
    learnMore: 'Saiba mais na documentação',
    opensInNewTab: '(abre em nova aba)',
    next: 'Próxima',
    seeResult: 'Ver resultado',
  },

  result: {
    documentTitle: 'Resultado — Quiz Claude Code',
    bands: {
      excelente: 'Excelente!',
      aprovado: 'Aprovado!',
      reprovado: 'Quase lá — revise e tente de novo',
    } satisfies Record<ResultBand, string>,
    levelLabel: (level: string) => `Nível ${level}`,
    correctOfTotal: (correct: number, total: number) => `${correct} de ${total} acertos`,
    score: (pct: number) => `${pct}%`,
    scoreLabel: 'Nota',
    unlocked: (level: string) => `Você liberou o nível ${level}!`,
    trackCompleted:
      'Parabéns! Você concluiu a trilha completa do Quiz Claude Code, do Iniciante ao Avançado.',
    byCategory: 'Desempenho por categoria',
    categoryScore: (correct: number, total: number) => `${correct}/${total}`,
    playAgain: 'Jogar novamente',
    nextLevel: 'Próximo nível',
    home: 'Início',
    share: {
      button: 'Compartilhar',
      // RF-10: sem nenhum dado pessoal.
      message: (pct: number, level: string, url: string) =>
        `Fiz ${pct}% no nível ${level} do Quiz Claude Code! Teste seus conhecimentos: ${url}`,
      copied: 'Copiado!',
      failed: 'Não foi possível copiar. Tente de novo.',
    },
  },

  notFound: {
    documentTitle: 'Página não encontrada — Quiz Claude Code',
    title: 'Página não encontrada',
    message: 'O endereço acessado não existe.',
    backHome: 'Voltar ao início',
  },

  settings: {
    open: 'Configurações',
    title: 'Configurações',
    close: 'Fechar configurações',
    timer: {
      legend: 'Cronômetro',
      modes: {
        normal: { label: 'Normal', description: '20 segundos por pergunta' },
        estendido: { label: 'Estendido', description: '40 segundos por pergunta' },
        desligado: { label: 'Desligado', description: 'Sem limite de tempo' },
      } satisfies Record<TimerMode, { label: string; description: string }>,
      note: 'Todos os modos valem igualmente para nota e desbloqueio. A mudança vale a partir da próxima partida.',
    },
    theme: {
      legend: 'Tema',
      options: { system: 'Seguir o sistema', light: 'Claro', dark: 'Escuro' } satisfies Record<
        Theme,
        string
      >,
    },
    reset: {
      heading: 'Progresso',
      description: 'Apaga as melhores notas e volta a bloquear os níveis Intermediário e Avançado.',
      button: 'Zerar progresso',
      confirmTitle: 'Zerar o progresso?',
      confirmMessage:
        'Suas melhores notas e os níveis liberados serão apagados. Essa ação não pode ser desfeita.',
      confirm: 'Zerar',
      cancel: 'Cancelar',
      done: 'Progresso zerado.',
    },
  },

  footer: {
    disclaimer: 'Projeto não oficial, sem afiliação com a Anthropic.',
    privacy:
      'Não coletamos dados pessoais. Resultados anônimos das partidas são gravados para melhorar o quiz.',
    repo: 'Código-fonte no GitHub',
  },
} as const;
