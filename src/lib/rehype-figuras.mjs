/**
 * Plugin rehype sin dependencias: en el Markdown, una imagen sola en su párrafo con título
 *   ![Texto alternativo](../../assets/blog/post/foto.jpg "Pie de foto")
 * se convierte en <figure><img><figcaption>Pie de foto</figcaption></figure>.
 */
export default function rehypeFiguras() {
  const esImagenSola = (n) => {
    if (n.type !== 'element' || n.tagName !== 'p') return false;
    const hijos = n.children.filter((c) => !(c.type === 'text' && !c.value.trim()));
    return hijos.length === 1 && hijos[0].type === 'element' && hijos[0].tagName === 'img';
  };
  const recorrer = (nodo) => {
    if (!nodo.children) return;
    nodo.children = nodo.children.map((n) => {
      if (!esImagenSola(n)) {
        recorrer(n);
        return n;
      }
      const img = n.children.find((c) => c.type === 'element');
      const pie = img.properties?.title;
      if (pie) delete img.properties.title;
      return {
        type: 'element',
        tagName: 'figure',
        properties: {},
        children: pie ? [img, { type: 'element', tagName: 'figcaption', properties: {}, children: [{ type: 'text', value: String(pie) }] }] : [img],
      };
    });
  };
  return (arbol) => recorrer(arbol);
}
