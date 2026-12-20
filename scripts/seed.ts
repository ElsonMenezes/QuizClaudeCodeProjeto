// npm run db:seed — sincroniza content/questions/*.json com a tabela `questions` (PRD §9.5).
// Roda SÓ localmente (ou em CI com segredo): usa a service_role de .env.local, que ignora a RLS.
// Idempotente: upsert por id; perguntas removidas do JSON viram active = false (nunca apagadas).
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

import { printErrorsAndExit, readAndValidateContent } from './lib/readContent.ts';
import { planSeed, type ExistingRow } from './lib/seedPlan.ts';

config({ path: '.env.local', quiet: true });

const url = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceRoleKey) {
  console.error(
    '✗ Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY em .env.local (veja .env.example).',
  );
  process.exit(1);
}

// 1. Lê e valida os JSON; para se algo estiver inválido.
const { errors, questions } = await readAndValidateContent();
if (errors.length > 0) printErrorsAndExit(errors);

const supabase = createClient(url, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const existing = await supabase.from('questions').select('id, active');
if (existing.error) {
  console.error(`✗ Erro ao ler as perguntas do banco: ${existing.error.message}`);
  process.exit(1);
}

const plan = planSeed(questions, existing.data as ExistingRow[], new Date().toISOString());

// 2. Upsert por id.
const upsert = await supabase.from('questions').upsert(plan.upserts, { onConflict: 'id' });
if (upsert.error) {
  console.error(`✗ Erro no upsert: ${upsert.error.message}`);
  process.exit(1);
}

// 3. Desativa as que saíram do JSON.
if (plan.deactivate.length > 0) {
  const deactivate = await supabase
    .from('questions')
    .update({ active: false, updated_at: new Date().toISOString() })
    .in('id', plan.deactivate);
  if (deactivate.error) {
    console.error(`✗ Erro ao desativar: ${deactivate.error.message}`);
    process.exit(1);
  }
}

// 4. Resumo.
console.log('✓ Seed concluído:');
console.log(`  inseridas:    ${plan.inserted.length}`);
console.log(`  atualizadas:  ${plan.updated.length}`);
console.log(
  `  desativadas:  ${plan.deactivate.length}${plan.deactivate.length ? ` (${plan.deactivate.join(', ')})` : ''}`,
);
