import Link from "next/link";
import { ArrowUpRight, Heart, MessageCircle, ShieldCheck } from "lucide-react";

const benefits = [
  {
    icon: ShieldCheck,
    title: "Publicaciones revisadas.",
    text: "Cada inmueble pasa por revisión antes de mostrarse en el catálogo.",
  },
  {
    icon: MessageCircle,
    title: "Contacto directo.",
    text: "Habla con quien publica la vivienda, sin intermediarios.",
  },
  {
    icon: Heart,
    title: "Todo en tu cuenta.",
    text: "Guarda favoritos, organiza visitas y conserva tus conversaciones.",
  },
];

export function AuthAside() {
  return (
    <div className="auth-aside">
      <p className="kicker">Mi Hogar en Línea</p>
      <h2>Una forma más directa de encontrar hogar en Quibdó.</h2>
      <ul className="auth-benefits">
        {benefits.map((benefit) => {
          const Icon = benefit.icon;
          return (
            <li key={benefit.title}>
              <Icon size={20} aria-hidden="true" />
              <span>
                <strong>{benefit.title}</strong> {benefit.text}
              </span>
            </li>
          );
        })}
      </ul>
      <Link className="text-link" href="/inmuebles">
        Explorar viviendas <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </div>
  );
}
