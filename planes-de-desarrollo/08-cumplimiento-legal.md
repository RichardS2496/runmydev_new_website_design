# Fase H · Cumplimiento legal en España y la UE

**Estado:** 🟡 páginas hechas el 2026-12-06 (aviso legal, privacidad, cookies; datos en `src/models/legal.ts`) · **Falta:** datos del titular, condiciones de contratación (cuando se venda online) y revisión por un asesor

> Este documento es una guía de trabajo para entender el panorama y preparar la web. **No es asesoramiento jurídico.** Los textos finales debe revisarlos un asesor o abogado, sobre todo las condiciones de contratación.

---

## 1. El panorama de un vistazo

| Norma | Qué regula | Qué exige en la web | Sanción orientativa |
|---|---|---|---|
| **LSSI-CE** (Ley 34/2002) | Servicios de la sociedad de la información y comercio electrónico | Aviso legal con la identidad del titular (art. 10), cookies (art. 22.2) y publicidad por email (art. 21) | Leves: hasta 30.000 € · graves: hasta 150.000 € |
| **RGPD** (UE 2016/679) + **LOPDGDD** (LO 3/2018) | Datos personales | Política de privacidad, información en cada formulario, base legal, plazos, derechos, encargados y transferencias | Hasta 20 M€ o el 4 % de la facturación. En pymes, en la práctica, de miles a decenas de miles de euros |
| **Guía de cookies de la AEPD** (2023) | Cómo pedir el consentimiento para cookies | Banner con «Rechazar» al mismo nivel que «Aceptar», configuración por categorías y no cargar nada antes del consentimiento | Vía LSSI |
| **TRLGDCU** (RDL 1/2007) | Consumidores (particulares) | Información precontractual, precio final con impuestos, desistimiento de 14 días y condiciones generales claras | Según la comunidad autónoma |
| **Directiva Ómnibus** (RDL 24/2021) | Reseñas y transparencia | Informar de si se verifican las reseñas y cómo | Vía consumidores |
| **Reglamento de IA** (UE 2024/1689), art. 50 | Transparencia de sistemas de IA | Avisar a la persona de que habla con una IA (chatbot). Aplicable desde el 2 de agosto de 2026 *(comprobar posibles aplazamientos del paquete Ómnibus digital)* | Hasta 15 M€ o el 3 % |
| **Ley 11/2023** (Acta Europea de Accesibilidad) | Accesibilidad de servicios digitales | Las **microempresas de servicios están exentas**, pero conviene cumplir WCAG 2.2 AA. Además, es un argumento de venta para clientes con tienda online | — |
| **Verifactu** (RD 1007/2023) | Software de facturación | Solo si el panel **emite facturas**. Obligatorio desde 2027 *(comprobar el calendario vigente)* | Hasta 50.000 € por software no conforme |
| **Hojas de reclamaciones** | Atención a consumidores | Depende de la **comunidad autónoma** del domicilio. Algunas exigen informar de ello también online | Autonómica |

> ℹ️ La antigua obligación de enlazar la plataforma europea de resolución de litigios en línea (ODR) desapareció: la plataforma cerró en julio de 2025. No hay que añadir ese enlace *(confirmarlo al redactar)*.

---

## 2. Autónomo o SL: qué cambia en la web

| Aspecto | Autónomo | SL |
|---|---|---|
| Identidad en el aviso legal (LSSI art. 10) | **Nombre y apellidos**, NIF y domicilio | Razón social, CIF, domicilio social y **datos del Registro Mercantil** |
| Responsable del tratamiento (RGPD) | Tú, como persona física | La sociedad |
| Imagen de «empresa» | Tu nombre aparece en el aviso legal y la privacidad; se puede usar «Run My Dev» como nombre comercial | Total: no aparece ninguna persona |
| Domicilio publicado | El fiscal. Se puede usar un **domicilio fiscal virtual** o un coworking para no publicar el de casa | El social (también puede ser virtual) |
| Responsabilidad | Ilimitada | Limitada al capital |
| Facturación y Verifactu | Aplica | Aplica |

**Importante:** sin estar dado de alta no se puede facturar. Mientras tanto, se recomienda **no activar la contratación ni el cobro**. La web puede estar publicada como escaparate, pero el aviso legal tiene que identificar al titular real igualmente.

Todo dato del titular se guarda en **un solo archivo** (`src/models/legal.ts`), así que cambiar de autónomo a SL será editar un archivo:

```ts
export const titular = {
  formaJuridica: '{{AUTONOMO|SL}}',
  nombreLegal: '{{RAZON_SOCIAL_O_NOMBRE_COMPLETO}}',
  nombreComercial: 'Run My Dev',
  nif: '{{NIF_CIF}}',
  domicilio: '{{DOMICILIO_FISCAL}}',
  registroMercantil: '{{TOMO_FOLIO_HOJA_O_NULL}}',
  emailContacto: 'contact@runmydev.com',
  emailPrivacidad: '{{EMAIL_PRIVACIDAD}}',
  comunidadAutonoma: '{{CCAA}}',
  fechaActualizacion: '{{AAAA-MM-DD}}',
};
```

El **teléfono no es obligatorio**: la LSSI pide un medio de contacto directo y efectivo, y el email junto con un formulario lo cumplen.

---

## 3. Páginas legales que hay que crear

| Página | URL | Contenido mínimo |
|---|---|---|
| Aviso legal | `/aviso-legal/` | Titular (sección 2), objeto, condiciones de uso, propiedad intelectual, responsabilidad, legislación aplicable |
| Política de privacidad | `/privacidad/` | Ver la sección 4 |
| Política de cookies | `/cookies/` | Qué cookies hay, para qué, cuánto duran, de quién son y cómo retirar el consentimiento |
| Condiciones de contratación | `/condiciones/` | Servicios, precios con IVA, forma de pago, plazos, **desistimiento** (con formulario modelo), garantías, cancelación del mantenimiento y reclamaciones |
| Información sobre la IA | sección en `/privacidad/` y aviso en el chatbot | Que es una IA, qué hace con los mensajes y quién es el proveedor |
| Declaración de accesibilidad | `/accesibilidad/` (opcional, recomendada) | Nivel WCAG que se busca y canal para avisar de problemas |

---

## 4. Privacidad (RGPD): contenido de la política

**Tratamientos que tendrá la web:**

| Tratamiento | Datos | Base legal | Plazo |
|---|---|---|---|
| Formulario de contacto | Nombre, email, mensaje | Medidas precontractuales (art. 6.1.b) | `{{12 meses}}` sin contratación |
| Calculadora de presupuesto | Lo anterior y la selección | Medidas precontractuales | `{{12 meses}}` |
| Comunicaciones comerciales | Email | **Consentimiento** (6.1.a), checkbox aparte | Hasta que se retire |
| Chatbot | Mensajes (anonimizados) | Interés legítimo en atender consultas (6.1.f) *(o consentimiento: decidir con el asesor)* | `{{30 días}}` |
| Clientes (contrato) | Datos de facturación | Contrato (6.1.b) y obligación legal (6.1.c) | 6 años (Código de Comercio) / 4 años (fiscal) |
| Analítica | Ninguno si es sin cookies | — | — |

**Encargados del tratamiento** (proveedores que tratan datos por nosotros), cada uno con su DPA:

| Proveedor | Uso | Ubicación | Transferencia internacional |
|---|---|---|---|
| Cloudflare | Hosting, Turnstile, analítica | Global | Marco de Privacidad de Datos UE-EE. UU. y cláusulas contractuales tipo |
| Supabase | Base de datos | UE (Frankfurt) | No, si se elige la región UE |
| Anthropic | Modelo de IA del chatbot | EE. UU. | Sí: DPF y cláusulas contractuales tipo |
| `{{Proveedor email}}` | Emails transaccionales | `{{}}` | `{{}}` |

**Información en dos capas** junto a cada formulario (primera capa):
> Responsable: {{nombreLegal}}. Finalidad: responder a tu solicitud y enviarte el presupuesto. Legitimación: aplicación de medidas precontractuales. Destinatarios: proveedores tecnológicos con contrato de encargo; no se ceden datos a terceros. Derechos: acceso, rectificación, supresión y otros, en {{emailPrivacidad}}. Más información en la [Política de privacidad](/privacidad/).

**Documentación interna** (no se publica, pero es obligatoria):
- Registro de actividades de tratamiento.
- Contratos de encargado firmados con cada proveedor.
- Análisis de riesgos y, en el chatbot, valorar si hace falta una evaluación de impacto.
- Procedimiento ante brechas de seguridad (aviso a la AEPD en 72 h).

> ⚠️ **Clínicas privadas:** si vendemos sistemas de citas a centros médicos, ellos tratarán **datos de salud** (categoría especial). Como encargados de su sistema, necesitaremos un contrato de encargo reforzado y medidas de seguridad mayores. Hay que tenerlo en cuenta en el producto y en el precio.

---

## 5. Cookies: estrategia
- **Objetivo: no usar cookies que no sean técnicas.** Analítica sin cookies (Cloudflare Web Analytics), sin píxeles de Meta ni de Google y con el contenido de Trustpilot copiado como texto estático.
- Si se consigue, **no hace falta banner**, aunque sí la política de cookies, que listaría solo las técnicas (sesión del panel, Turnstile y preferencia de tema si se guarda).
- Si en el futuro se añade Google Ads con remarketing o similar: banner conforme a la guía de la AEPD (Aceptar, Rechazar y Configurar en la primera capa, con el mismo peso visual), sin cargar nada antes del consentimiento y pidiéndolo de nuevo cada 24 meses como máximo.

---

## 6. Consumidores (se vende también a particulares)
- **Precios con IVA incluido** visibles (la calculadora muestra las dos cifras).
- **Información precontractual** antes de contratar: identidad, características, precio total, duración, cancelación y desistimiento.
- **Desistimiento de 14 días naturales** en contratos a distancia. Si el cliente pide **expresamente** que el servicio empiece antes, se le informa de que pagará la parte proporcional y de que pierde el derecho cuando el servicio se haya completado. Esto se recoge en un checkbox al contratar.
- Formulario modelo de desistimiento en las condiciones.
- Hojas de reclamaciones: comprobar la normativa de `{{CCAA}}`.

---

## 7. Checklist de implementación

| # | Tarea | Bloquea |
|---|---|---|
| 1 | [ ] `src/models/legal.ts` con los `{{}}` | — |
| 2 | [ ] Componente `AvisoPrivacidad.astro` (primera capa) para los formularios | D |
| 3 | [ ] Checkboxes de consentimiento no premarcados (privacidad y comercial por separado) | D |
| 4 | [ ] Páginas: aviso legal, privacidad, cookies, condiciones y accesibilidad | publicación |
| 5 | [ ] Analítica sin cookies; revisar que nada de terceros cargue antes de tiempo | publicación |
| 6 | [ ] Aviso de IA en el chatbot y en su sección de privacidad | K |
| 7 | [ ] Texto de verificación de reseñas | F |
| 8 | [ ] Retención automática y borrado en el panel | J |
| 9 | [ ] DPA con Cloudflare, Supabase, Anthropic y el proveedor de email | publicación |
| 10 | [ ] Registro de actividades de tratamiento (documento interno) | publicación |
| 11 | [ ] Revisión por un asesor | publicación |

## 8. Decisiones abiertas
- Forma jurídica (sección 2) y gestoría.
- Base legal del chatbot: interés legítimo o consentimiento.
- Plazos de conservación definitivos.
