# Fase F · Reseñas

**Estado:** ✅ hecho el 2026-11-29 (16 reseñas de Trustpilot, nota 4,5) · **Depende de:** —

## Objetivo
Una sección de reseñas más estética y llamativa, que transmita confianza y cumpla la Directiva Ómnibus.

## 1. Propuesta visual

| Elemento | Detalle |
|---|---|
| Cabecera | Nota media grande (p. ej. «4,9»), estrellas, nº de reseñas y logo de Trustpilot con enlace. Solo datos reales |
| Reseña destacada | Una cita grande con tipografía display y una chispa de la marca como comilla |
| Muro en movimiento | 2 filas de tarjetas que se desplazan en sentidos opuestos (*marquee*), se pausan al pasar el ratón o con el foco y se paran con `prefers-reduced-motion` |
| Tarjeta | Estrellas, texto (máx. ~240 caracteres y «leer más»), avatar con iniciales y color de marca, nombre, sector o empresa, etiqueta del servicio y sello «Verificada en Trustpilot» |
| Enlace al caso | Si la reseña es de un proyecto del portafolio: «Ver proyecto →» |
| Cristal | Tarjetas `surface` con el borde especular de `.glass` en la destacada |

## 2. Datos (`testimonios.json`, después la tabla `resenas`)

```ts
{
  autor: string;
  empresa?: string;
  sector?: string;
  texto: string;
  nota: 1 | 2 | 3 | 4 | 5;
  fecha: string;            // ISO
  fuente: 'trustpilot' | 'google' | 'directa';
  urlFuente?: string;
  verificada: boolean;
  servicio?: string;        // id del servicio
  proyecto?: string;        // id del proyecto
  lang: 'es' | 'en';
  destacada?: boolean;
}
```

## 3. Requisitos legales
- **Directiva Ómnibus** (RDL 24/2021): hay que **informar de si se verifican las reseñas y cómo**. Texto propuesto bajo la sección: «Mostramos reseñas publicadas en Trustpilot por clientes reales. No las editamos ni mostramos solo las positivas.» Ese texto tiene que ser cierto.
- No hay que inventar ni retocar reseñas, y hace falta permiso para mostrar nombre y empresa en las reseñas directas.
- **SEO:** Google no muestra estrellas para reseñas que una empresa publica de sí misma (`AggregateRating` en `Organization` o `LocalBusiness`). No hay que añadir ese marcado.
- El widget oficial de Trustpilot instala cookies, así que se usa **contenido estático** (copiado con su enlace) o el widget solo después del consentimiento.

## 4. Tareas
1. [x] Ampliar el esquema de `testimonios` (`nota`, `fecha`, `empresa`, `sector`, `servicio`, `proyecto`, `fuente`, `urlFuente`, `destacada`).
2. [x] Datos reales importados de Trustpilot con `npm run resenas:actualizar` (ver la sección 6).
3. [x] Rediseñar `Testimonials.astro`: variante «completa» (home) con reseña destacada y muro en movimiento, y variante «compacta» (servicios).
4. [x] Texto de verificación (Ómnibus) bajo la sección.
5. [x] En las páginas de servicio, primero las reseñas de ese servicio (campo `servicio`).
6. [x] Tarjetas de altura uniforme: texto limitado a 160 caracteres (`LIMITE_TARJETA` en `src/views/components/sections/resenas.ts`), cortado en una palabra, y «Ver más» abre la reseña íntegra en un `<dialog>` que pausa el carrusel. Componente `ResenaCard.astro`.

## 5. Criterios de aceptación
- La animación se para con `prefers-reduced-motion` y se pausa con el foco del teclado.
- Sin cookies de terceros antes del consentimiento.
- La información de verificación es visible junto a las reseñas.

## 6. Actualización trimestral de reseñas

**Cada ~3 meses** (próxima: finales de febrero de 2027):

```bash
npm run resenas:actualizar              # descarga, guarda el CSV y actualiza la web
npm run resenas:actualizar -- --solo-csv  # solo descarga, para revisar antes
```

| Paso | Qué hace |
|---|---|
| Descarga | Firecrawl (`FIRECRAWL_API_KEY`) lee `es.trustpilot.com/review/runmydev.com?languages=all`, todas las páginas e idiomas, ~1 crédito por página |
| Lectura | Usa los datos estructurados de la página (`__NEXT_DATA__`), no el texto visible |
| Copia de revisión | `datos/resenas-trustpilot.csv` |
| Fusión | `src/content/testimonios.json`: respeta lo editado a mano (`destacada`, `servicio`, `proyecto`, `empresa`, `sector`), actualiza el texto original, la nota y la fecha, añade las nuevas y **retira las que el autor haya borrado** |
| Resumen | `src/content/resenas-resumen.json` (nota media y total) |

Después: revisar el CSV y los cambios, `npm run build` y publicar.

**Avisos:**
- Con `page=1` explícito Trustpilot filtra por idioma; el script solo añade `page` a partir de la 2.
- Si Trustpilot cambia su página, el script falla con «No se encontró __NEXT_DATA__» y hay que adaptarlo.
- Las condiciones de Trustpilot prohíben la extracción automatizada; se asume el riesgo de una descarga puntual de las reseñas propias. Alternativa sin riesgo: exportación CSV desde Trustpilot Business.
- No se filtra por nota: el aviso de la web dice que no se seleccionan solo las positivas.

