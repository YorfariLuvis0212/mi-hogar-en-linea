/**
 * Los datos estructurados se serializan con `<` escapado para que un título o
 * una descripción aportados por el anunciante no puedan cerrar el script.
 */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
