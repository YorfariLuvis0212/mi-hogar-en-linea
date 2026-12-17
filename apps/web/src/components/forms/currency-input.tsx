"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
} from "react";

import { Input } from "@/components/ui/input";

type CurrencyInputProps = {
  id: string;
  name: string;
  defaultValue?: string;
  placeholder?: string;
  required?: boolean;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

/** Solo dígitos: los cánones de arriendo se pactan en pesos enteros. */
function onlyDigits(raw: string) {
  return raw.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
}

function group(integer: string) {
  return integer.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function editValue(raw: string) {
  const integer = onlyDigits(raw);
  return { integer, display: integer ? group(integer) : "" };
}

function caretInFormattedValue(raw: string, cursor: number, formatted: string) {
  let remaining = raw.slice(0, cursor).replace(/\D/g, "").length;
  let position = 0;
  for (; position < formatted.length && remaining > 0; position += 1) {
    if (formatted[position] !== ".") remaining -= 1;
  }
  return position;
}

/** El valor guardado puede traer decimales heredados; se redondea a pesos. */
function fromStoredValue(value: string) {
  if (!value.trim()) return "";
  const numeric = Number(value.replace(",", "."));
  return Number.isFinite(numeric) ? String(Math.round(numeric)) : "";
}

/**
 * Campo de precio en pesos colombianos.
 *
 * El valor visible se agrupa por miles y no muestra centavos, igual que los
 * importes del resto del producto. El valor que viaja al formulario conserva
 * la forma numérica que espera la validación (`950000.00`).
 */
export function CurrencyInput({
  id,
  name,
  defaultValue = "",
  placeholder,
  required,
  ...accessibility
}: CurrencyInputProps) {
  const [amount, setAmount] = useState(() =>
    editValue(fromStoredValue(defaultValue)),
  );
  const input = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);

  useLayoutEffect(() => {
    if (caret.current !== null && input.current === document.activeElement) {
      input.current?.setSelectionRange(caret.current, caret.current);
    }
    caret.current = null;
  }, [amount]);

  function update(raw: string, position: number) {
    const next = editValue(raw);
    caret.current = caretInFormattedValue(raw, position, next.display);
    setAmount(next);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const field = event.currentTarget;
    update(field.value, field.selectionStart ?? field.value.length);
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const field = event.currentTarget;
    if (field.selectionStart !== 0 || field.selectionEnd !== field.value.length)
      return;
    const pasted = event.clipboardData.getData("text");
    event.preventDefault();
    update(pasted, pasted.length);
  }

  return (
    <>
      <input
        type="hidden"
        name={name}
        value={amount.integer ? `${amount.integer}.00` : ""}
      />
      <Input
        ref={input}
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={amount.display}
        maxLength={28}
        onChange={handleChange}
        onPaste={handlePaste}
        placeholder={placeholder}
        required={required}
        aria-required={required || undefined}
        {...accessibility}
      />
    </>
  );
}
