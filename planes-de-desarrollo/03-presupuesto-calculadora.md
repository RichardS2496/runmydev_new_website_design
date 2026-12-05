# Fase D · Calculadora de presupuesto

**Estado:** ⬜ pendiente · **Depende de:** B (catálogo de servicios) · **Se amplía en:** J (precios en base de datos)

## Objetivo
Sustituir «Pedir cotización» por una calculadora que dé al momento un **precio orientativo** y convierta la visita en un lead cualificado. Es el CTA principal de toda la web.

## 1. Nombre y ubicación

| Elemento | Valor |
|---|---|
| CTA del header y del hero | «Calcula tu presupuesto» |
| Subtítulo | «Tu precio en 1 minuto, sin llamadas» |
| URL | `/presupuesto/` · preselección: `/presupuesto/?servicio=chatbots-con-ia` |
| También se usa en | Cada página de servicio (bloque «Precio orientativo»), el chatbot (fase K) y el panel (fase J) |

## 2. Flujo

| Paso | Pregunta | Ejemplo |
|---|---|---|
| 1 | ¿Qué necesitas? | Tarjetas por grupo, con IA primero: chatbot, automatización, carta digital, reservas, web, app… |
| 2 | Detalles | Preguntas que dependen del producto: nº de páginas, idiomas, nº de servicios o profesionales, integraciones… |
| 3 | Extras | Pagos online, panel admin, multidioma, SEO inicial, textos, fotos… |
| 4 | Mantenimiento | Los 3 planes, con uno **preseleccionado** (el recomendado para el producto) y la opción «sin mantenimiento» |
| 5 | Resultado | Rango de precio, plazo estimado, cuota mensual y desglose |
| 6 | Recibirlo por email | Formulario breve con consentimiento → guarda el lead y envía el resumen |

En escritorio, una barra lateral fija muestra el precio en vivo. En móvil, una barra inferior. Se puede volver atrás sin perder lo elegido, y la selección queda en la URL para poder compartirla.

## 3. Modelo de datos

Es la misma estructura para el JSON de la etapa 1 y para la base de datos de la etapa 2.

```ts
type Producto = {
  id: string;                 // 'chatbot-ia', 'carta-digital', 'web-corporativa'…
  grupo: 'ia' | 'soluciones' | 'webs' | 'otros';
  nombre: string;
  descripcion: string;
  precioBase: number;         // € sin IVA
  plazoSemanas: [number, number];
  preguntas: string[];        // ids de Pregunta
  planRecomendado: string;    // id de PlanMantenimiento
  activo: boolean;
  orden: number;
};

type Pregunta = {
  id: string;
  texto: string;
  tipo: 'unica' | 'multiple' | 'cantidad' | 'si_no';
  opciones?: Opcion[];
  cantidad?: { min: number; max: number; incluidas: number; precioUnidad: number };
};

type Opcion = { id: string; texto: string; precio: number; semanasExtra?: number };

type PlanMantenimiento = {
  id: 'esencial' | 'pro' | 'crecimiento';
  nombre: string;
  cuotaMensual: number;       // € sin IVA
  incluye: string[];
};

type ConfigPresupuesto = {
  iva: number;                // 0.21
  margenRango: number;        // 0.15 → muestra de -0 % a +15 %
  redondeo: number;           // 10 → redondea a decenas
  textoLegal: string;
};
```

## 4. Motor de cálculo
- Una **función pura** en `src/models/presupuesto/calcular.ts`:
  `calcular(catalogo, seleccion) → { min, max, minConIva, maxConIva, plazo, cuotaMensual, desglose[] }`
- La usan la interfaz (precio en vivo), el endpoint (que **vuelve a calcular en el servidor**: nunca se confía en el precio que envía el navegador) y el chatbot (herramienta `calcular_presupuesto`).
- Con pruebas unitarias (Vitest): casos límite, cantidades máximas y productos inactivos.

## 5. Precios e IVA (se vende también a particulares)
- Se muestran **siempre las dos cifras**: «1.200 € + IVA · 1.452 € IVA incluido». Así se cumple con consumidores y es claro para empresas.
- Texto fijo: «Precio orientativo y no vinculante, calculado con la información facilitada. El presupuesto definitivo se confirma por escrito tras revisar tu proyecto.»
- La cuota de mantenimiento se muestra por mes, con y sin IVA.

## 6. Fuente de datos por etapas

| Etapa | Fuente | Cómo se edita |
|---|---|---|
| 1 (esta fase) | `src/content/presupuesto.json` validado con Zod, leído desde `models/repositories/presupuesto.repo.ts` | En el código |
| 2 (fase J) | Tablas de Supabase (ver [05](05-base-de-datos-y-panel.md)), leídas por `presupuesto.repo.ts` desde `/api/presupuesto/catalogo` con caché | Panel admin, sin recompilar |

La interfaz y el motor no cambian entre etapas: solo cambia el repositorio.

## 7. Lead (paso 6)
- **Campos:** nombre*, email*, tipo de cliente* (particular / autónomo / empresa), empresa, teléfono (opcional), mensaje.
- **Checkboxes**, nunca premarcados: aceptación de privacidad* y, por separado y opcional, recibir comunicaciones comerciales (LSSI art. 21).
- **Primera capa de información RGPD** junto al botón (ver [08](08-cumplimiento-legal.md)).
- **Antispam:** Cloudflare Turnstile y un campo trampa (honeypot).
- **Acciones:** guardar en `presupuestos` (desde la fase J; antes, solo por email), enviar el resumen al cliente y un aviso interno.
- Proveedor de email: decisión abierta (preferible con servidores en la UE).

## 8. Analítica (sin cookies)
Eventos: inicio, paso completado, abandono por paso, resultado visto y lead enviado. Con Cloudflare Web Analytics o con un registro propio, para no necesitar consentimiento.

## 9. Accesibilidad
Cada paso es un `fieldset` con su `legend`. El precio se anuncia con `aria-live="polite"`. Todo funciona con teclado, con foco visible y respetando `prefers-reduced-motion`.

## 10. Tareas
1. [ ] Tipos y esquema Zod del catálogo, y `presupuesto.json` con precios ficticios marcados como `{{PRECIO}}`.
2. [ ] Motor `calcular.ts` y sus pruebas.
3. [ ] Página `/presupuesto/` e isla del asistente (TypeScript sin framework, como el resto del proyecto).
4. [ ] Preselección por `?servicio=` y estado en la URL.
5. [ ] Formulario del lead con consentimiento y Turnstile.
6. [ ] Endpoint `/api/presupuesto` (necesita el adaptador de Cloudflare: fase I) que recalcula y envía.
7. [ ] Bloque «Precio orientativo» reutilizable en las páginas de servicio.
8. [ ] Textos legales y aviso de precio orientativo.

## 11. Criterios de aceptación
- El precio que muestra la interfaz coincide con el que calcula el servidor en el 100 % de las pruebas.
- Cambiar un precio en la fuente de datos cambia el resultado sin tocar la interfaz.
- Se llega al resultado en 6 clics o menos.
- No se envía un lead sin consentimiento, y el checkbox comercial es independiente.

## 12. Decisiones abiertas
- Precios reales y plan preseleccionado por producto.
- ¿Se permite descargar el presupuesto en PDF?
- ¿El rango de precio se muestra siempre o solo cuando hay incertidumbre (proyectos a medida)?
