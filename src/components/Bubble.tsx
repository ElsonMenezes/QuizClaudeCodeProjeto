import type { ReactNode } from 'react';

type Size = 'sm' | 'md' | 'lg' | 'xl';

interface Props {
  children?: ReactNode;
  /** Marcada a caneta pelo jogador. */
  filled?: boolean;
  /** Anima o preenchimento (só quando a marca responde a uma ação do jogador). */
  animate?: boolean;
  size?: Size;
  /** Contorno mais forte (ex.: a pergunta atual). */
  strong?: boolean;
  className?: string;
}

const sizes: Record<Size, string> = {
  sm: 'h-5 w-7 text-[0.6875rem]',
  md: 'h-7 w-10 text-sm',
  lg: 'h-11 w-16 text-xl',
  xl: 'h-16 w-24 text-3xl sm:h-20 sm:w-28 sm:text-4xl',
};

/**
 * A bolha oval do cartão-resposta. Decorativa (aria-hidden): o significado sempre está num
 * texto ao lado ou no rótulo acessível do elemento que a contém.
 */
export function Bubble({
  children,
  filled = false,
  animate = false,
  size = 'md',
  strong = false,
  className = '',
}: Props) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[50%] border-[1.5px] font-bold type-narrow ${
        strong ? 'border-print' : 'border-print-line'
      } ${filled ? 'text-on-pen' : 'text-print'} ${sizes[size]} ${className}`}
    >
      {filled && <span className={`absolute inset-0 bg-pen ${animate ? 'animate-ink' : ''}`} />}
      <span className="relative">{children}</span>
    </span>
  );
}
