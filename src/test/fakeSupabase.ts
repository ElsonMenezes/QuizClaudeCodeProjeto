// Cliente Supabase falso para testar os repositórios sem rede.
import type { SupabaseClient } from '@supabase/supabase-js';

export interface QueryResult {
  data?: unknown;
  error?: { message: string; code?: string } | null;
}

/** Query encadeável (select/eq/in/insert) que resolve com `result`; `pending` nunca resolve. */
export function fakeQuery(result: QueryResult | 'pending') {
  const calls: { method: string; args: unknown[] }[] = [];
  const query: Record<string, unknown> = {};
  for (const method of ['select', 'eq', 'in', 'insert']) {
    query[method] = (...args: unknown[]) => {
      calls.push({ method, args });
      return query;
    };
  }
  query.then = (onFulfilled: (v: unknown) => unknown, onRejected: (e: unknown) => unknown) =>
    result === 'pending'
      ? new Promise(() => {})
      : Promise.resolve({ data: null, error: null, ...result }).then(onFulfilled, onRejected);
  return { query, calls };
}

/** Cliente cujo `from(tabela)` devolve as queries dadas, em ordem (a última se repete). */
export function fakeClient(...queries: ReturnType<typeof fakeQuery>[]) {
  const tables: string[] = [];
  let i = 0;
  const client = {
    from: (table: string) => {
      tables.push(table);
      const q = queries[Math.min(i++, queries.length - 1)];
      if (!q) throw new Error('fakeClient sem queries');
      return q.query;
    },
  };
  return { client: client as unknown as SupabaseClient, tables };
}
