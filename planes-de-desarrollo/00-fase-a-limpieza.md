# Fase A · Limpieza, navegación y «presupuesto»

**Estado:** ✅ hecho el 2026-11-29 (lo pendiente pasa a la fase C)

## Objetivo
Presentar Run My Dev como empresa, no como persona, y unificar el vocabulario para España («presupuesto», no «cotización»).

## Hecho

| Cambio | Archivos |
|---|---|
| Eliminados `phone`, `phoneHref` y `whatsapp` | `src/models/site.ts` |
| Eliminado `telephone` del JSON-LD | `src/models/seo.ts` |
| Pie sin teléfono ni WhatsApp | `src/views/components/site/Footer.astro` |
| El botón «Escribir por WhatsApp» pasa a ser «Cuéntanos tu proyecto» (`/contacto/`) | `src/views/components/sections/CtaBand.astro` |
| «Nosotros» sale de la navegación principal | `src/models/site.ts` |
| CTA: «Calcula tu presupuesto» → `/presupuesto/` | `site.ts`, `Header.astro` (mega menú) |
| «Cotización» cambiado por «presupuesto» en FAQ, proceso, portafolio, meta de desarrollo web y guía de marca | varios |
| Firma de email sin teléfono | `src/pages/marca.astro` |

Comprobación: `astro check` con 0 errores y la build correcta.

## Pendiente (pasa a otras fases)
- Bloque «Por qué Run My Dev», que sustituye a «Nosotros» → [02-home.md](02-home.md)
- Crear `/presupuesto/` (de momento el enlace da 404) → [03-presupuesto-calculadora.md](03-presupuesto-calculadora.md)
- Crear `/contacto/` con un formulario conforme al RGPD → [08-cumplimiento-legal.md](08-cumplimiento-legal.md)
- Revisar en la web antigua (WordPress) que el teléfono no siga en Google Business, en las redes sociales ni en el JSON-LD antiguo.
