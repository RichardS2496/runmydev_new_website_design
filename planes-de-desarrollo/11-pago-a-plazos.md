# Fase M · Planes mensuales con contrato (pago inicial + cuotas)

**Estado:** ⏸️ en espera de constituir la empresa · **Depende de:** forma jurídica (H), E (mantenimiento), J (panel y cobros)

## Objetivo
Que el cliente pueda contratar un proyecto sin pagarlo entero al principio: un **pago inicial** al firmar y después una **cuota mensual única** que incluye el resto del desarrollo y el mantenimiento. Así se baja la barrera de entrada y se asegura el ingreso recurrente.

Decidido el 2026-12-06. Se activa cuando RunMyDev sea empresa y pueda firmar contratos y facturar.

## 1. Modelo propuesto (cifras por decidir)

| Concepto | Propuesta |
|---|---|
| Pago inicial | `{{30–50}} %` del desarrollo, al firmar |
| Resto del desarrollo | Repartido en `{{12 o 24}}` cuotas, **sin intereses** |
| Cuota mensual | Parte del desarrollo + plan de mantenimiento, en un solo cargo |
| Al terminar el plazo | Solo queda la cuota de mantenimiento |
| Permanencia | La del plazo elegido (el desarrollo ya está hecho) |
| Baja anticipada | Se paga lo pendiente del desarrollo; el mantenimiento se cancela sin penalización |

**Ejemplo** (web corporativa de 1.800 € con plan Esencial de 39 €/mes, entrada del 40 % y 12 cuotas):

```text
Al firmar:        720 € + IVA
Meses 1–12:       90 € (desarrollo) + 39 € (mantenimiento) = 129 €/mes + IVA
Desde el mes 13:  39 €/mes + IVA
```

## 2. En la calculadora
- En el paso 5, un selector **«Pago único / Pago a plazos»** que muestre la entrada y la cuota mensual.
- El motor (`calcular.ts`) añade una función pura `financiar(resultado, { entrada, meses })` y su configuración en `presupuesto.json` (`config.plazos`).
- Solo se muestra cuando haya un plan de mantenimiento elegido: el plazo va unido al mantenimiento.

## 3. Contrato y cobro
- **Contrato firmado** antes de empezar, con firma electrónica: alcance, plazos, entregables, propiedad del código y del dominio, permanencia y qué pasa si hay impago.
- **Cobro recurrente:** domiciliación SEPA o Stripe Billing (ver [04](04-mantenimiento.md), sección 4), con un mandato SEPA firmado.
- **Impago:** aviso, plazo para regularizar y suspensión del servicio. Nunca borrar los datos del cliente sin aviso previo.
- **Facturación:** factura de la entrada y una factura por cuota, compatibles con **Verifactu**.

## 4. Puntos legales para revisar con el asesor
- **Crédito al consumo (Ley 16/2011):** en principio, el aplazamiento sin intereses ni gastos queda fuera de su ámbito. Hay que confirmarlo: si se cobra más por pagar a plazos, pasaría a ser financiación con obligaciones propias.
- **Consumidores:** 14 días de desistimiento. Una permanencia solo es válida si está justificada (aquí lo está, porque el desarrollo se presta al principio) y la penalización debe ser proporcional (lo pendiente del desarrollo, nada más).
- **Propiedad:** se puede pactar que el código pase al cliente cuando liquide el desarrollo. El dominio debe estar siempre a nombre del cliente.

## 5. Tareas
1. [ ] Decidir el porcentaje de entrada, los plazos disponibles y si hay un mínimo de importe.
2. [ ] Modelo de contrato (con el asesor).
3. [ ] `financiar()` en el motor, con sus pruebas, y el selector en el paso 5.
4. [ ] Cobro recurrente y facturación (fase J).
5. [ ] En el área cliente, mostrar las cuotas pagadas y pendientes (fase L).
