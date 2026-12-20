// Classes compartilhadas de botões, links com cara de botão e da "folha" (alvo de toque ≥ 44px — RNF-03).
// Botões são ovais como as bolhas do cartão-resposta; a folha tem cantos quase retos, como papel.
const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-2.5 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60';

export const buttonPrimary = `${base} bg-pen text-on-pen hover:bg-pen-strong`;

export const buttonSecondary = `${base} border-[1.5px] border-ink/25 bg-sheet text-ink hover:border-ink/60`;

export const sheet = 'rounded-md border border-print-line/70 bg-sheet';

/** Rótulo de formulário: Archivo estreita, na cor da impressão. */
export const formLabel = 'type-narrow text-[0.9375rem] font-semibold text-print';
