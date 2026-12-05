# Fase J · Base de datos (Supabase) y panel administrativo

**Estado:** ⬜ pendiente · **Depende de:** I (despliegue), D y E (estructura de precios y planes)

## Objetivo
Gestionar desde un panel propio lo que cambia a menudo (precios, planes, leads, reseñas y proyectos) sin tocar código ni recompilar. Es también la base del área cliente.

## 1. Qué va en la base de datos y qué en el repositorio

| Dato | Dónde | Motivo |
|---|---|---|
| Textos SEO de servicios y hubs | Repositorio (Markdown) | Páginas estáticas, más rápidas y con historial en git |
| Catálogo de la calculadora y planes | **Supabase** | Se editan a menudo desde el panel |
| Leads y presupuestos | **Supabase** | Datos personales, con control de acceso |
| Reseñas | **Supabase** (más adelante) | Moderación y verificación |
| Proyectos del portafolio | Repositorio al principio; Supabase si crecen | Depende de la fase G |
| Datos legales del titular | `src/models/legal.ts` | Cambian muy poco |

## 2. Esquema inicial

| Tabla | Columnas clave |
|---|---|
| `productos` | id, grupo, nombre, descripcion, precio_base, plazo_min, plazo_max, plan_recomendado, activo, orden |
| `preguntas` | id, producto_id, texto, tipo, orden, cantidad_min, cantidad_max, incluidas, precio_unidad |
| `opciones` | id, pregunta_id, texto, precio, semanas_extra, orden |
| `planes_mantenimiento` | id, nombre, cuota_mensual, incluye (jsonb), activo |
| `config_presupuesto` | iva, margen_rango, redondeo, texto_legal |
| `presupuestos` | id, creado_en, seleccion (jsonb), total_min, total_max, cuota, estado (nuevo / contactado / propuesta / ganado / perdido), cliente_id |
| `clientes_potenciales` | id, nombre, email, telefono, tipo_cliente, empresa, consentimiento_privacidad_en, consentimiento_comercial_en, origen (calculadora / contacto / chatbot) |
| `resenas` | id, autor, texto, nota, fuente, verificada, fecha, servicio, proyecto, visible |
| `auditoria` | id, usuario, tabla, accion, antes, despues, fecha |

## 3. Seguridad
- **Región UE** (Frankfurt) y contrato de encargado del tratamiento (DPA) con Supabase.
- **RLS** en todas las tablas. Lectura pública solo de `productos`, `preguntas`, `opciones`, `planes_mantenimiento` y `config_presupuesto` activos, y siempre a través del endpoint con caché, no desde el navegador.
- Las escrituras se hacen siempre desde el servidor (Worker) con la clave de servicio, que nunca llega al navegador.
- Supabase Auth con **MFA obligatoria** para los usuarios del panel. Roles `admin` y `editor`.
- Registro de auditoría de cambios de precios.

## 4. Panel administrativo (`/admin/`)
- Renderizado en el servidor, con `noindex` y protegido por sesión.
- **Módulos:**
  1. Catálogo y precios, con vista previa del resultado de la calculadora.
  2. Planes de mantenimiento.
  3. Leads y presupuestos, con un embudo por estado, notas y exportación CSV.
  4. Reseñas: moderar, marcar como verificada y ocultar.
  5. Ajustes: IVA, textos legales del calculador y datos del titular `{{}}`.
  6. (Fase K) Chatbot: métricas y conversaciones anonimizadas.
- **RGPD:** botón «Eliminar datos de este contacto» (derecho de supresión) y borrado automático de leads sin contratación a los `{{12}}` meses.

## 5. Área cliente (fase L, se planificará aparte)
Proyectos y su estado, plan de mantenimiento, horas consumidas, facturas e informes. Si se emiten facturas desde el panel: **Verifactu**.

## 6. Tareas
1. [ ] Crear el proyecto de Supabase (UE) y aplicar migraciones SQL versionadas en `supabase/migrations/`.
2. [ ] Políticas RLS y pruebas de acceso.
3. [ ] Llevar `presupuesto.json` a las tablas (script de *seed*).
4. [ ] Cambiar `presupuesto.repo.ts` para que lea del endpoint con caché.
5. [ ] Autenticación y MFA del panel.
6. [ ] Módulos del panel, en el orden de la sección 4.
7. [ ] Tareas programadas de retención (Cloudflare Cron Triggers).

## 7. Criterios de aceptación
- Un cambio de precio en el panel se ve en la calculadora en 5 minutos o menos, sin desplegar.
- Ningún dato personal es accesible con la clave pública.
- Todo cambio de precio queda en la auditoría.
