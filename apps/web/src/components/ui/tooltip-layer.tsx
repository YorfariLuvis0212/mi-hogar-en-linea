"use client";

import { useEffect, useRef, useState } from "react";

type Placement = "top" | "bottom";

type Tooltip = {
  text: string;
  left: number;
  top: number;
  placement: Placement;
};

/**
 * Sustituye los tooltips nativos del navegador por una etiqueta propia.
 *
 * La app ya no usa el atributo `title` para esto: los elementos que necesitan
 * una pista llevan `data-tip`. Así el navegador no dibuja su recuadro gris y la
 * pista sigue el lenguaje visual del producto. El contenido de `data-tip` es
 * siempre texto plano controlado por la aplicación.
 */
export function TooltipLayer() {
  const [tip, setTip] = useState<Tooltip | null>(null);
  const active = useRef<HTMLElement | null>(null);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function targetOf(node: EventTarget | null) {
      return node instanceof Element
        ? node.closest<HTMLElement>("[data-tip], [title]")
        : null;
    }

    function textOf(target: HTMLElement) {
      const tip = target.dataset.tip?.trim();
      if (tip) return tip;
      // Compatibilidad con `title` heredado: se traslada a `data-tip` y se
      // retira del DOM para que el navegador no dibuje su recuadro gris.
      const title = target.getAttribute("title")?.trim();
      if (!title) return null;
      target.dataset.tip = title;
      target.removeAttribute("title");
      return title;
    }

    function show(target: HTMLElement) {
      const text = textOf(target);
      if (!text) return;

      const rect = target.getBoundingClientRect();
      const placement: Placement = rect.top > 72 ? "top" : "bottom";
      active.current = target;
      setTip({
        text,
        left: rect.left + rect.width / 2,
        top: placement === "top" ? rect.top - 9 : rect.bottom + 9,
        placement,
      });
    }

    function hide() {
      active.current = null;
      setTip(null);
    }

    function onPointerOver(event: PointerEvent) {
      const target = targetOf(event.target);
      if (!target || target === active.current) return;
      show(target);
    }

    function onPointerOut(event: PointerEvent) {
      const target = targetOf(event.target);
      if (!target || target !== active.current) return;
      if (
        event.relatedTarget instanceof Node &&
        target.contains(event.relatedTarget)
      ) {
        return;
      }
      hide();
    }

    function onFocus(event: FocusEvent) {
      const target = targetOf(event.target);
      if (target) show(target);
    }

    function onBlur(event: FocusEvent) {
      const target = targetOf(event.target);
      if (target && target === active.current) hide();
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") hide();
    }

    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("pointerout", onPointerOut);
    document.addEventListener("pointerdown", hide);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", onBlur);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);

    return () => {
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerout", onPointerOut);
      document.removeEventListener("pointerdown", hide);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", onBlur);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, []);

  // Mantiene la etiqueta dentro de la ventana cuando el elemento está cerca de
  // un borde; se mide después de renderizar porque el ancho depende del texto.
  useEffect(() => {
    const node = layer.current;
    if (!tip || !node) return;
    const rect = node.getBoundingClientRect();
    const margin = 8;
    const min = rect.width / 2 + margin;
    const max = window.innerWidth - rect.width / 2 - margin;
    node.style.left = `${Math.min(Math.max(tip.left, min), max)}px`;
  }, [tip]);

  if (!tip) return null;

  return (
    <div
      ref={layer}
      className="app-tooltip"
      data-placement={tip.placement}
      style={{ left: tip.left, top: tip.top }}
      role="presentation"
      aria-hidden="true"
    >
      {tip.text}
    </div>
  );
}
