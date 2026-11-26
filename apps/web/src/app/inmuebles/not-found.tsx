import Link from "next/link";
export default function Missing() {
  return (
    <section className="public-wrap public-page">
      <h1>Vivienda no disponible</h1>
      <p>Puede haberse retirado del catálogo.</p>
      <Link href="/inmuebles" className="text-link">
        Explorar otras viviendas
      </Link>
    </section>
  );
}
