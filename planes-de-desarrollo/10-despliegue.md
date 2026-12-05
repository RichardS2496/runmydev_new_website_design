# Fase I · Despliegue y hosting

**Estado:** ⬜ pendiente · **Desbloquea:** D (endpoint), J (panel) y K (chatbot)

## Objetivo
Publicar la web con el menor coste posible y con un servidor para los endpoints (calculadora, chatbot y panel), sin perder el posicionamiento de la web de WordPress.

## 1. Plataforma recomendada: Cloudflare

| Necesidad | Solución de Cloudflare |
|---|---|
| Páginas estáticas | Prerenderizado de Astro (por defecto) |
| Endpoints `/api/*`, `/admin/` | `@astrojs/cloudflare` con `prerender = false` en esas rutas |
| Historial del chatbot y caché | KV o Durable Objects |
| Antispam | Turnstile |
| Analítica sin cookies | Web Analytics |
| Tareas programadas (retención RGPD) | Cron Triggers |
| Secretos | `ANTHROPIC_API_KEY`, `SUPABASE_SERVICE_KEY`, `TURNSTILE_SECRET` y el del email, como secretos del Worker |

> Comprobar que la versión del adaptador es compatible con Astro 6.4 y Node 22.17 (el entorno local).

## 2. Migración desde WordPress
1. [ ] Rastrear las URLs actuales (sitemap de WordPress y Search Console).
2. [ ] Tabla de **redirecciones 301** de las antiguas a las nuevas (`public/_redirects`).
3. [ ] Conservar los slugs que ya posicionan.
4. [ ] Dar de alta el nuevo sitemap en Search Console y vigilar errores 404 durante 4 semanas.

## 3. Dominio y email
- DNS en Cloudflare.
- Email del dominio con **SPF, DKIM y DMARC** configurados, para que los presupuestos no lleguen a spam.

## 4. Tareas
1. [ ] Instalar y configurar el adaptador (salida híbrida).
2. [ ] Entornos: *preview* por rama y producción.
3. [ ] Secretos y variables.
4. [ ] Redirecciones 301.
5. [ ] Cambio de DNS con poco tráfico y vuelta atrás preparada.

## 5. Criterios de aceptación
- 0 URLs antiguas con 404 que tuvieran tráfico.
- Los endpoints responden en menos de 300 ms (sin contar el modelo de IA).
