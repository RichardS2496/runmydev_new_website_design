# Fase E · Planes de mantenimiento

**Estado:** ⬜ pendiente · **Depende de:** D

## Objetivo
Convertir el mantenimiento en el **ingreso recurrente** del negocio: planes claros, presentes en la calculadora, en cada servicio y en la home.

## 1. Planes (los precios se definirán más adelante)

| | Esencial | Pro ★ | Crecimiento |
|---|---|---|---|
| Cuota mensual | `{{PRECIO}}` € + IVA | `{{PRECIO}}` € + IVA | `{{PRECIO}}` € + IVA |
| Para quién | Webs sencillas | Webs con reservas o tienda, chatbots | Negocios que quieren mejorar cada mes |
| Actualizaciones y seguridad | ✓ | ✓ | ✓ |
| Copias de seguridad | Semanales | Diarias | Diarias + restauración probada |
| Vigilancia de caídas | ✓ | ✓ con aviso inmediato | ✓ |
| SSL y dominio vigilados | ✓ | ✓ | ✓ |
| Horas de cambios al mes | `{{H}}` | `{{H}}` | `{{H}}` |
| Tiempo de respuesta | `{{48 h}}` | `{{24 h}}` | `{{8 h}}` |
| Informe mensual | — | ✓ | ✓ con recomendaciones |
| SEO técnico y rendimiento | — | Revisión trimestral | Mensual |
| **IA:** uso del chatbot incluido | — | Hasta `{{N}}` conversaciones al mes | Hasta `{{N}}` + ajuste mensual de respuestas |

> Para los productos con IA, el coste de la API del modelo lo paga Run My Dev y se recupera en la cuota. Por eso el plan debe incluir un **tope de uso** y un precio por exceso, para no perder dinero con clientes con mucho tráfico.

## 2. Condiciones (revisar con el asesor)
- Pago mensual, o anual con descuento de `{{X}} %`.
- Permanencia: se recomienda **ninguna**, o un mínimo de 3 meses solo si va unido a un proyecto con descuento.
- **Consumidores:** derecho de desistimiento de 14 días naturales. Si piden empezar antes, pagan la parte proporcional (ver [08](08-cumplimiento-legal.md)).
- Qué no incluye: rediseños, funcionalidades nuevas o contenidos (se presupuestan aparte).
- Las horas no usadas no se acumulan, o se acumulan solo un mes (decisión abierta).

## 3. Dónde aparece

| Lugar | Cómo |
|---|---|
| Calculadora | Paso 4, con el plan recomendado preseleccionado |
| Páginas de servicio | Bloque «Mantenimiento recomendado» |
| Home | Resumen de los 3 planes |
| `/mantenimiento-web/` | Tabla comparativa completa, preguntas frecuentes y CTA |
| Área cliente (fase L) | Plan contratado, horas consumidas e informes |

## 4. Cobro recurrente (fase J o L)
Opciones: Stripe Billing (tarjeta y SEPA) o domiciliación SEPA con el banco. Decisión abierta. Si el panel emite facturas, tiene que cumplir **Verifactu** (ver [08](08-cumplimiento-legal.md)).

## 5. Tareas
1. [ ] Definir planes y condiciones (con precios `{{}}`).
2. [ ] Añadirlos a `presupuesto.json` (`PlanMantenimiento`).
3. [ ] Rediseñar `/mantenimiento-web/` con la tabla comparativa.
4. [ ] Componente `PlanesMantenimiento.astro` reutilizable.
5. [ ] Condiciones de contratación del mantenimiento (página legal).

## 6. Criterios de aceptación
- Todos los proyectos que salen de la calculadora muestran la cuota mensual recomendada.
- Las condiciones de cancelación y desistimiento se pueden consultar antes de contratar.
