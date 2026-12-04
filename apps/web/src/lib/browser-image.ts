async function loadBitmap(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file);
    } catch {
      // Algunos navegadores admiten formatos en Image que no decodifica ImageBitmap.
    }
  }

  return new Promise((resolve, reject) => {
    const image = new window.Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo leer la imagen."));
    };
    image.src = url;
  });
}

function canvasDataUrl(canvas: HTMLCanvasElement, quality: number) {
  const webp = canvas.toDataURL("image/webp", quality);
  if (webp.startsWith("data:image/webp")) return webp;
  return canvas.toDataURL("image/jpeg", quality);
}

/**
 * Redimensiona y comprime en el navegador antes de enviar.
 *
 * Así el formulario no depende de un servicio de subida y las fotos pierden
 * metadatos como la ubicación GPS. El resultado se guarda como data URL.
 */
export async function compressImage(
  file: File,
  options: { longestSide: number; maxLength: number },
): Promise<string> {
  const source = await loadBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context || source.width === 0 || source.height === 0) {
      throw new Error("No se pudo procesar la imagen.");
    }

    let longestSide = options.longestSide;
    let quality = 0.72;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const scale = Math.min(
        1,
        longestSide / Math.max(source.width, source.height),
      );
      canvas.width = Math.max(1, Math.round(source.width * scale));
      canvas.height = Math.max(1, Math.round(source.height * scale));
      context.imageSmoothingQuality = "high";
      context.drawImage(source, 0, 0, canvas.width, canvas.height);
      const data = canvasDataUrl(canvas, quality);

      if (data.length <= options.maxLength) return data;
      longestSide = Math.round(longestSide * 0.78);
      quality = Math.max(0.48, quality - 0.06);
    }
    throw new Error("La fotografía sigue siendo muy pesada.");
  } finally {
    if ("close" in source) source.close();
  }
}
