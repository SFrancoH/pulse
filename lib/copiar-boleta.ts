export async function copiarEnlaceBoleta(value: string) {
  if (!value.trim()) throw new Error("Falta el enlace");
  const url = new URL(value, document.baseURI);
  if (!["https:", "http:"].includes(url.protocol)) throw new Error("Enlace inválido");
  try {
    await navigator.clipboard.writeText(url.href);
    return true;
  } catch {
    // Navegadores integrados o sin acceso al portapapeles.
    const previous = document.activeElement;
    const field = document.createElement("textarea");
    field.value = url.href;
    field.readOnly = true;
    field.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
    document.body.appendChild(field);
    try {
      field.focus();
      field.select();
      field.setSelectionRange(0, field.value.length);
      if (document.execCommand?.("copy")) return true;
    } catch {
      // El navegador también puede restringir la copia por selección.
    } finally {
      field.remove();
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    }
    window.prompt("Copia el enlace de la boleta", url.href);
    return false;
  }
}
