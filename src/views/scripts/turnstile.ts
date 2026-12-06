/**
 * Cloudflare Turnstile en modo invisible, compartido por los formularios (analizador, contacto…).
 * `verificador(contenedor)` devuelve una función que pide un token nuevo en cada envío.
 * Solo se ve la casilla si Cloudflare necesita una interacción; entonces se espera al usuario.
 * Sin PUBLIC_TURNSTILE_SITEKEY devuelve '' y el servidor tampoco lo exige.
 */
import { PUBLIC_TURNSTILE_SITEKEY } from 'astro:env/client';

interface Turnstile {
  render(el: HTMLElement, opciones: Record<string, unknown>): string;
  execute(id: string): void;
  reset(id: string): void;
}
const turnstileListo = (): Promise<Turnstile | null> =>
  new Promise((ok) => {
    if (!PUBLIC_TURNSTILE_SITEKEY) return ok(null);
    const t0 = Date.now();
    const mirar = () => {
      const ts = (window as unknown as { turnstile?: Turnstile }).turnstile;
      if (ts) ok(ts);
      else if (Date.now() - t0 > 10_000) ok(null); // bloqueado o sin conexión: el servidor decidirá
      else setTimeout(mirar, 100);
    };
    mirar();
  });

export function verificador(contenedor: HTMLElement, aviso?: HTMLElement) {
  let id: string | null = null;
  let resolver: ((token: string) => void) | null = null;
  let sinPrisa: (() => void) | null = null;
  return async (): Promise<string> => {
    const ts = await turnstileListo();
    if (!ts) return '';
    return new Promise((ok) => {
      // Cada petición tiene su propio cierre: un temporizador viejo no puede contestar a una petición nueva
      let hecho = false;
      const fin = (token: string) => {
        if (hecho) return;
        hecho = true;
        window.clearTimeout(reloj);
        if (aviso) aviso.hidden = true;
        ok(token);
      };
      resolver = fin;
      // Sin respuesta en 20 s, se sigue (el servidor decidirá). Si Cloudflare pide una casilla, se espera al humano.
      const reloj = window.setTimeout(() => fin(''), 20_000);
      sinPrisa = () => {
        window.clearTimeout(reloj);
        if (aviso) aviso.hidden = false;
      };
      if (id === null) {
        id = ts.render(contenedor, {
          sitekey: PUBLIC_TURNSTILE_SITEKEY,
          theme: 'dark',
          language: 'es',
          appearance: 'interaction-only',
          execution: 'execute',
          callback: (token: string) => resolver?.(token),
          'error-callback': () => resolver?.(''),
          'expired-callback': () => resolver?.(''),
          'before-interactive-callback': () => sinPrisa?.(),
        });
      } else {
        ts.reset(id);
      }
      ts.execute(id);
    });
  };
}
