# Fase C · Reordenación de la home

**Estado:** ⬜ pendiente · **Depende de:** B

## Objetivo
Que la home refleje la nueva prioridad (IA, después soluciones por sector y después webs), que dé peso al mantenimiento y que sustituya la página «Nosotros» por un bloque de confianza.

## Orden propuesto

| # | Sección | Hoy | Cambio |
|---|---|---|---|
| 1 | Hero | «Diseño y desarrollo web…» | Mensaje IA primero. Ejemplo: «IA, webs y apps que ponen tu negocio **en marcha**.» CTA: «Calcula tu presupuesto» |
| 2 | Servicios (bento) | ✅ 2026-11-29: IA en la celda grande, automatizaciones y mantenimiento en celdas anchas, y webs y secundarios en la fila inferior | Al llegar la fase B: bento por grupos (IA, soluciones, webs y apps, mantenimiento) y los secundarios fuera del bento |
| 3 | Soluciones por sector | — | **Nueva.** Tarjetas por sector (restaurantes, clínicas, peluquerías, estética) con precio «desde» |
| 4 | Mantenimiento | — | **Nueva.** Los tres planes resumidos y el enlace a la página |
| 5 | Por qué Run My Dev | — | **Nueva**, en lugar de «Nosotros»: método, garantías, cifras y tecnología. Sin fotos personales |
| 6 | Proceso | existe | Se mantiene |
| 7 | Portafolio | existe | Según la fase G |
| 8 | Reseñas | existe | Según la fase F |
| 9 | Preguntas frecuentes | existe | Añadir preguntas sobre IA, mantenimiento y la calculadora |
| 10 | CTA final | existe | Ya está adaptado (sin WhatsApp) |

## Contenido de «Por qué Run My Dev»
- 3 o 4 garantías: precio cerrado por escrito, plazos en el contrato, el código y el dominio son tuyos, soporte en menos de X horas.
- Cifras: proyectos entregados, años y nota en Trustpilot. Solo datos reales.
- La forma de trabajar: un equipo, un interlocutor y un área cliente para seguir el proyecto.

## Tareas
1. [ ] Nuevo texto del hero y de `site.description` y `index.astro` (meta).
2. [ ] Bento por grupos (`ServicesBento` filtrado por `destacado` y `grupo`).
3. [ ] Componentes `Sectores.astro`, `MantenimientoResumen.astro` y `PorQue.astro`.
4. [ ] Ampliar `homeFaqs`.

## Criterios de aceptación
- En la primera pantalla se ve la IA como propuesta principal y el CTA de la calculadora.
- El mantenimiento aparece en la home con un enlace claro a sus planes.
