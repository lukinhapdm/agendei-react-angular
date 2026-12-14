import { z } from 'zod';

// Falha cedo, no boot, se faltar variável de ambiente
const envSchema = z.object({
  SUPABASE_URL: z.url(),
  SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  CORS_ORIGINS: z
    .string()
    .optional()
    .transform(
      (v) =>
        v
          ?.split(',')
          .map((o) => o.trim())
          .filter(Boolean) ?? [],
    ),
  PORT: z.coerce.number().int().positive().default(3000),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    throw new Error(`Variáveis de ambiente inválidas:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
