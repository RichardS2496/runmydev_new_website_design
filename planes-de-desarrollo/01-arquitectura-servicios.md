# Fase B · Arquitectura de servicios y plantilla de páginas

**Estado:** 🟡 en curso: grupo IA publicado el 2026-11-29 · **Depende de:** A

## Objetivo
Reorganizar los servicios según la nueva prioridad comercial. Cada grupo tendrá una página «hub» y cada servicio su propia página con una plantilla común. Así hay más páginas indexables, todas con la misma calidad y con buen enlazado interno.

## 1. Mapa de servicios

| Grupo (hub) | Página | Tipo | Hoy |
|---|---|---|---|
| **Inteligencia artificial y automatización** `/inteligencia-artificial/` | Chatbots con IA `/chatbots-con-ia/` | servicio | nuevo |
| | Automatizaciones `/automatizaciones/` | servicio | existe |
| | Desarrollo con IA (agentes y apps con IA) `/desarrollo-con-ia/` | servicio | existe |
| | Calculadoras de presupuesto online `/calculadoras-de-presupuesto/` | servicio | nuevo |
| **Soluciones por sector** `/soluciones/` | Carta digital para restaurantes `/soluciones/carta-digital-restaurantes/` | solución | nuevo |
| | Reservas para hostelería `/soluciones/reservas-restaurantes/` | solución | nuevo |
| | Citas para clínicas privadas `/soluciones/citas-clinicas/` | solución | nuevo |
| | Citas para peluquerías y barberías `/soluciones/citas-peluquerias/` | solución | nuevo |
| | Citas para centros de estética `/soluciones/citas-centros-estetica/` | solución | nuevo |
| **Webs y aplicaciones** `/webs-y-aplicaciones/` | Diseño web `/diseno-web/` | servicio | existe |
| | Desarrollo web `/desarrollo-web/` | servicio | existe |
| | Aplicaciones web y paneles administrativos `/aplicaciones-web/` | servicio | nuevo |
| | Tiendas online `/tiendas-online/` | servicio | ¿decidir? |
| **Mantenimiento** (de primer nivel) | Mantenimiento web `/mantenimiento-web/` | servicio + planes | existe |
| **Otros servicios** (sin hub) | Google Ads `/google-ads/` | secundario | existe |
| | Identidad de marca `/identidad-de-marca/` | secundario | existe |

> ⚠️ Antes de fijar los slugs hay que hacer un **estudio de palabras clave** (volumen en España). Por ejemplo: «carta digital restaurante» frente a «carta QR», «software reservas restaurante» frente a «sistema de reservas», o «cotizador online» frente a «calculadora de presupuestos». Los slugs existentes no se tocan para no perder posicionamiento.

## 2. Plantillas

### 2.1 Página de servicio y de solución (plantilla común)

| # | Bloque | Contenido | SEO |
|---|---|---|---|
| 1 | Migas de pan | Inicio › Grupo › Servicio | `BreadcrumbList` |
| 2 | Hero | H1 con la palabra clave, subtítulo con el beneficio, CTA «Calcula tu presupuesto» (con `?servicio=<id>`) y CTA secundario | H1 único |
| 3 | Para quién es | 3–4 perfiles o sectores | long tail |
| 4 | Problema → solución | 3 pilares (ya existe `pilares` en el esquema) | |
| 5 | Qué incluye | Lista de entregables | |
| 6 | Cómo funciona | Proceso en 4 pasos (reutiliza `Process`, adaptado) | |
| 7 | Demo o visual | Captura, mockup o demo interactiva (en IA, un vídeo o GIF del chatbot: el chat real solo está en el área cliente) | |
| 8 | Casos | Proyectos del portafolio filtrados por este servicio | enlazado interno |
| 9 | Precio orientativo | «Desde X € + IVA», con su versión con IVA incluido y un CTA a la calculadora con el servicio preseleccionado | |
| 10 | Mantenimiento | Qué plan se recomienda para este servicio | venta cruzada |
| 11 | Tecnologías | Chips (ya existe `tecnologias`) | |
| 12 | Preguntas frecuentes | 4–6 preguntas propias del servicio | `FAQPage` |
| 13 | Servicios relacionados | 3 tarjetas | enlazado interno |
| 14 | CTA final | `CtaBand` | |

JSON-LD por página: `Service` (con `provider` apuntando a `#empresa`), `BreadcrumbList` y `FAQPage`.

### 2.2 Página hub de grupo

Hero del grupo → rejilla de servicios del grupo (tarjetas del bento) → tabla «¿Cuál necesito?» que compara los servicios → casos → preguntas frecuentes del grupo → CTA.

### 2.3 Servicios secundarios
Usan la misma plantilla, pero sin entrada destacada en la home ni columna propia en el mega menú. Aparecen en el pie y en una fila pequeña de «Otros servicios» al final del mega menú y de la página `/webs-y-aplicaciones/`.

## 3. Cambios en el modelo de contenido (`src/content.config.ts`)

Campos que se añaden a `servicios`:

```ts
grupo: z.enum(['ia', 'soluciones', 'webs', 'mantenimiento', 'otros']),
tipo: z.enum(['servicio', 'solucion', 'secundario']).default('servicio'),
destacado: z.boolean().default(false),        // aparece en el bento de la home
paraQuien: z.array(z.string()).optional(),
incluye: z.array(z.string()).optional(),
proceso: z.array(z.object({ titulo: z.string(), texto: z.string() })).optional(),
precioRef: z.string().optional(),             // id del producto en la calculadora
planRecomendado: z.string().optional(),       // id del plan de mantenimiento
relacionados: z.array(z.string()).max(3).optional(),
```

Nueva colección `grupos` (un `.md` por hub): `nombre`, `orden`, `h1`, `intro`, `metaTitle`, `metaDescription` y `faqs`.

Las soluciones por sector van en `src/content/servicios/soluciones/*.md` (el `id` incluye la carpeta, así que la URL sale sola).

## 4. Navegación

- **Mega menú:** tres columnas (IA · Soluciones · Webs y apps), una cuarta con Mantenimiento destacado y una fila inferior de «Otros servicios».
- **Navegación principal:** Servicios ▾ · Mantenimiento · Portafolio · Contacto, más el CTA «Calcula tu presupuesto».
- **Pie:** una columna por grupo.

## 5. Tareas

1. [ ] Estudio de palabras clave y confirmación de slugs (los nuevos son **provisionales**: validarlos con Google Keyword Planner o Search Console).
2. [x] Ampliar el esquema y crear la colección `grupos` (`src/content.config.ts`, `src/content/grupos/`).
3. [x] Una sola ruta `src/pages/[...slug].astro` para servicios y hubs. **Solo se publica lo que tiene `h1`**, para no indexar páginas a medias.
4. [x] Componentes de la plantilla (`src/views/components/service/*`) y vistas (`src/views/pages/ServicioPage.astro`, `GrupoPage.astro`).
5. [ ] Redactar el contenido:
   - [x] Grupo IA: hub `/inteligencia-artificial/`, `/chatbots-con-ia/`, `/desarrollo-con-ia/`, `/automatizaciones/` y `/calculadoras-de-presupuesto/` (2026-11-29)
   - [x] `/desarrollo-web/` y `/diseno-web/` (2026-11-29)
   - [x] Secundarios: `/google-ads/` e `/identidad-de-marca/` (2026-11-29)
   - [ ] `/mantenimiento-web/` (después de la fase E)
   - [ ] Soluciones por sector (hub y 5 páginas)
   - [ ] Webs y apps: hub, aplicaciones web y ¿tiendas?
6. [x] Mega menú y menú móvil por grupos. El pie sigue como una lista ordenada por prioridad.
7. [x] JSON-LD `Service`, `BreadcrumbList` y `FAQPage`.
8. [ ] Mapa de redirecciones 301 desde las URLs de WordPress (ver [10-despliegue.md](10-despliegue.md)).

**Ampliación de venta (2026-11-29):** la plantilla suma una ilustración en el hero por tipo de servicio (`HeroVisual.astro`), la franja de garantías, «¿Te suena?» (campo `dolores`), un CTA intermedio, reseñas y una guía larga (cuerpo Markdown del `.md`) con una tarjeta de presupuesto fija al lado. Orden: promesa → confianza → problema → encaje → solución → prueba → precio → objeciones.

**Notas:** «Casos» solo aparece si hay proyectos con ese servicio (en IA todavía no hay ninguno). «Servicios relacionados» solo enlaza a páginas publicadas. Los nombres van con minúscula inicial en todo salvo la primera palabra («Desarrollo web»), y los nombres propios se respetan («Google Ads»).

## 6. Criterios de aceptación
- Cada página tiene un H1 único, `metaTitle` de 65 caracteres o menos y `metaDescription` de 160 o menos, y una palabra clave principal sin canibalizar a otra página.
- Desde cualquier servicio se llega en un clic a la calculadora con el servicio preseleccionado.
- Lighthouse SEO y Accesibilidad con 100, y Rendimiento con 95 o más en móvil.

## 7. Decisiones abiertas
- ¿Se mantiene «Tiendas online» como servicio propio o va dentro de desarrollo web?
- ¿Las soluciones por sector se venden como producto cerrado (precio fijo y alta rápida) o como proyecto a medida? Se recomienda **producto cerrado**, porque encaja mejor con la calculadora y con el mantenimiento.
