import Link from "next/link";
// Identidad tipográfica provisional hasta recibir el logo oficial.
export function Wordmark() {
  return (
    <Link className="wordmark" aria-label="Mi Hogar en Línea, inicio" href="/">
      Mi Hogar <em>en línea</em>
    </Link>
  );
}
