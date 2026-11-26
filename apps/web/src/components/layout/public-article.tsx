import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
export function PublicArticle({
  title,
  intro,
  children,
  back = "/",
  backLabel = "Volver al inicio",
}: {
  title: string;
  intro?: string;
  children: ReactNode;
  back?: string;
  backLabel?: string;
}) {
  return (
    <article className="public-wrap article-page">
      <Link className="back-link" href={back}>
        <ArrowLeft size={17} />
        {backLabel}
      </Link>
      <h1>{title}</h1>
      {intro && <p className="article-intro">{intro}</p>}
      {children}
    </article>
  );
}
