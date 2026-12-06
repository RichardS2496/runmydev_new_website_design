/** Tipos mínimos del runtime de Cloudflare Workers (bindings como el KV «ANALISIS»). */
declare module 'cloudflare:workers' {
  export const env: Record<string, unknown>;
}
