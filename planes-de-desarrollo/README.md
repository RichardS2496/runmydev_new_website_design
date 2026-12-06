# Planes de desarrollo · Run My Dev

Hoja de ruta del rediseño de runmydev.com. Cada fase tiene su propio documento, y ese documento es la referencia al trabajar en ella.

## Convenciones

- **Estado:** ⬜ pendiente · 🟡 en curso · ✅ hecho · ⏸️ en espera de una decisión
- Cada documento sigue la misma estructura: **objetivo → alcance → dependencias → diseño → tareas → criterios de aceptación → decisiones abiertas**.
- Las decisiones se anotan con su fecha en el documento de la fase y, si afectan a todo el proyecto, también en este README.
- Los campos por sustituir se escriben como `{{EN_MAYUSCULAS}}`, para encontrarlos con una búsqueda.

## Roadmap

| # | Fase | Documento | Depende de | Estado |
|---|---|---|---|---|
| A | Limpieza: teléfono, WhatsApp, navegación y «presupuesto» | [00-fase-a-limpieza.md](00-fase-a-limpieza.md) | — | ✅ |
| B | Arquitectura de servicios y plantilla de páginas (SEO) | [01-arquitectura-servicios.md](01-arquitectura-servicios.md) | A | 🟡 grupo IA hecho |
| C | Reordenación de la home (IA primero, sin «Nosotros») | [02-home.md](02-home.md) | B | ⬜ |
| D | Calculadora de presupuesto | [03-presupuesto-calculadora.md](03-presupuesto-calculadora.md) | B | 🟡 funciona; faltan precios reales |
| E | Planes de mantenimiento | [04-mantenimiento.md](04-mantenimiento.md) | D | ⬜ |
| F | Reseñas | [06-resenas.md](06-resenas.md) | — | ✅ (actualizar cada 3 meses) |
| G | Portafolio (primero investigar, después decidir) | [07-portafolio.md](07-portafolio.md) | — | ⏸️ |
| H | Cumplimiento legal España y UE | [08-cumplimiento-legal.md](08-cumplimiento-legal.md) | — (se completa al elegir la forma jurídica) | ⬜ |
| I | Despliegue y hosting (Cloudflare) | [10-despliegue.md](10-despliegue.md) | — | ⬜ |
| J | Base de datos (Supabase) y panel administrativo | [05-base-de-datos-y-panel.md](05-base-de-datos-y-panel.md) | I, D, E | ⬜ |
| K | Chatbot con IA (solo en el área cliente) | [09-chatbot-ia.md](09-chatbot-ia.md) | L, D, H | ⬜ |
| L | Área cliente | se planificará dentro de J | J | ⬜ |
| M | Planes mensuales con contrato (pago inicial + cuotas) | [11-pago-a-plazos.md](11-pago-a-plazos.md) | H (empresa), E, J | ⏸️ |

La numeración de los archivos sigue el tema, no el orden de ejecución. El orden lo marca la columna «Depende de».

```
A ─► B ─► C
     └──► D ─► E ─┐
I ───────────────►└─► J ─► L ─► K
H ─────────────────────────────►┘
F, G (independientes)
```

## Decisiones tomadas

| Fecha | Decisión |
|---|---|
| 2026-11-29 | Sin página «Nosotros» de momento: un bloque «Por qué Run My Dev» en la home |
| 2026-11-29 | Radios: píldora en elementos interactivos pequeños y 20–32 px en superficies. Se mantiene lo actual |
| 2026-11-29 | «Cotización» pasa a ser «presupuesto». CTA principal: **«Calcula tu presupuesto»** en `/presupuesto/` |
| 2026-11-29 | Prioridad: 1) IA y automatización, 2) soluciones por sector, 3) webs y apps. El mantenimiento es el ingreso base |
| 2026-11-29 | Google Ads e identidad de marca se mencionan sin destacarlos: tienen página propia (SEO), pero solo aparecen en el pie y en «Otros servicios» |
| 2026-11-29 | Cada grupo de servicios tiene una vista propia con una plantilla común, para indexar más páginas |
| 2026-11-29 | Imagen de empresa: fuera WhatsApp y el teléfono personal |
| 2026-11-29 | Los precios se editan desde un panel administrativo con base de datos. Hasta entonces, desde un JSON con la misma estructura |
| 2026-12-06 | El chatbot no será público: solo en el área cliente (usuarios autenticados), para controlar el coste. En la web pública, nada de chat |
| 2026-12-06 | Sin demo de carta digital en runmydev.com |
| 2026-12-06 | Precios tras el estudio de mercado: web corporativa 1.800 € (5 páginas, +150 €/página), landing page 790 €, tienda 2.800 € (según productos, categorías y carga), carta digital 320 € (diseño único), automatización 750 €, calculadora 1.200 €, desarrollo con IA 3.000 €, app a medida 5.000 €, identidad 450/850/1.400 €. Chatbot, reservas y mantenimiento sin cambios |
| 2026-12-06 | Cuando sea empresa: pago inicial + cuotas mensuales con el mantenimiento incluido, con contrato firmado (fase M) |
| 2026-11-29 | Público: particulares, autónomos y empresas de cualquier tamaño. Por eso hay que mostrar precios con IVA y aplicar el desistimiento a consumidores |

## Ideas apuntadas

| Fecha | Idea | Notas |
|---|---|---|
| 2026-12-06 | **Desarrollos tipo plantilla** por sector (restaurante, clínica, barbería, corporativa…) para vender más rápido y adaptarlos a cada cliente, con funciones adicionales a su elección | Permitiría un precio de entrada más bajo y plazos más cortos. En la calculadora encajaría como opción «plantilla adaptada» frente a «diseño a medida» en cada producto |

## Decisiones abiertas globales

| Decisión | Afecta a | Notas |
|---|---|---|
| Forma jurídica: autónomo o SL | H, D, J | Cambia el aviso legal, el responsable del tratamiento y la facturación |
| Precios reales | D, E | La estructura se prepara sin ellos |
| Modelo del chatbot | K | Claude Opus 5.5 o Claude Haiku 5.5. Ver el documento 09 |
| Proveedor de email transaccional | D, J | Preferible con servidores en la UE |
