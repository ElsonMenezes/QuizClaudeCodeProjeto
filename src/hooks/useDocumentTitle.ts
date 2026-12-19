import { useEffect } from 'react';

/** Atualiza o <title> a cada página, para leitores de tela e abas (RNF-02). */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
