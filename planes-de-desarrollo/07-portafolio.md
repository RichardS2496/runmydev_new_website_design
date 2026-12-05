# Fase G · Portafolio (investigación)

**Estado:** ⏸️ en espera de decidir el enfoque · **Depende de:** —

## Objetivo
Decidir cómo mostrar el trabajo para que **venda**, no solo para que se vea bonito. Hoy hay 6 proyectos con una captura y un resumen.

## 1. Preguntas que hay que responder primero
1. ¿Cuántos proyectos hay de verdad, y de cuáles tenemos permiso del cliente para mostrarlos?
2. ¿Tenemos **resultados medibles** (más reservas, menos llamadas, mejor posición en Google)?
3. ¿Hay proyectos de IA o automatización? Si no los hay, ¿hacemos **demos propias** (p. ej. el chatbot de la web o una carta digital de ejemplo)?
4. ¿La web antigua de cada cliente sigue publicada, para enlazarla?

## 2. Enfoques posibles

| | A · Rejilla con filtros | B · Vitrina de dispositivos | C · Casos de estudio |
|---|---|---|---|
| Qué es | Rejilla por sector o servicio y una ficha corta por proyecto | Mockups de portátil y móvil con scroll de la web al pasar el ratón | Páginas largas: reto → solución → resultado → reseña |
| Impacto visual | Medio | **Alto** | Medio-alto |
| Poder de venta | Medio | Medio | **Alto** |
| SEO | Bajo | Bajo | **Alto** (una página por caso) |
| Esfuerzo | Bajo | Medio | Alto, porque hay que redactar |
| Necesita | Capturas | Capturas completas de la página | Datos y testimonio |

**Recomendación preliminar:** combinar **B** en la home (impacto) con **C** en `/portafolio/<proyecto>/` (venta y SEO), y filtros por sector en `/portafolio/`. Se empieza por 2 o 3 casos completos en lugar de 6 a medias.

## 3. Datos por proyecto

```ts
{ nombre, cliente, sector, servicios[], año, url?, capturaEscritorio, capturaMovil,
  reto, solucion, resultados?: { cifra: string; texto: string }[],
  tecnologias[], resena?: id, destacado, orden, permisoCliente: boolean }
```

## 4. Siguiente paso
Hacer 2 prototipos visuales (B y C) con un proyecto real y elegir sobre ellos.

## 5. Decisiones abiertas
- El enfoque definitivo.
- ¿Se muestran demos propias como «proyectos de ejemplo»? Si se muestran, deben indicarlo claramente para no inducir a error (Ley de Competencia Desleal y de Consumidores).
