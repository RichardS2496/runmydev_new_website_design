/** Trazado de la chispa de cuatro puntas de la marca, centrada en (cx, cy) con radio r. */
export function spark(cx: number, cy: number, r: number): string {
  const f = (v: number) => +v.toFixed(1);
  return (
    `M${f(cx)} ${f(cy - r)}C${f(cx + r * 0.12)} ${f(cy - r * 0.3)} ${f(cx + r * 0.3)} ${f(cy - r * 0.12)} ${f(cx + r)} ${f(cy)}` +
    `C${f(cx + r * 0.3)} ${f(cy + r * 0.12)} ${f(cx + r * 0.12)} ${f(cy + r * 0.3)} ${f(cx)} ${f(cy + r)}` +
    `C${f(cx - r * 0.12)} ${f(cy + r * 0.3)} ${f(cx - r * 0.3)} ${f(cy + r * 0.12)} ${f(cx - r)} ${f(cy)}` +
    `C${f(cx - r * 0.3)} ${f(cy - r * 0.12)} ${f(cx - r * 0.12)} ${f(cy - r * 0.3)} ${f(cx)} ${f(cy - r)}Z`
  );
}
