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

function splitRaw(raw: string) {
  const clean = raw.replace(/[^\d,]/g, "");
  const [integer = "", decimals = ""] = clean.split(",");
  return {
    integer: integer.replace(/^0+(?=\d)/, ""),
    decimals: decimals.slice(0, 2),
  };
}

/**
 * Los valores de base de datos y algunos importes copiados usan punto decimal.
 * Una terminación de tres cifras se mantiene como separador de miles.
 */
function localizeCanonical(raw: string) {
  const trimmed = raw.trim();
  return /^\d+\.\d{1,2}$/.test(trimmed) ? trimmed.replace(".", ",") : trimmed;
}

function group(integer: string) {
  return integer.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function editValue(raw: string) {
  const { integer, decimals } = splitRaw(raw);
  const display = integer ? `${group(integer)},${decimals.padEnd(2, "0")}` : "";
  return { integer, decimals, display };
}

function caretInFormattedValue(raw: string, cursor: number, formatted: string) {
  let remaining = raw.slice(0, cursor).replace(/[^\d,]/g, "").length;
  let position = 0;
  for (; position < formatted.length && remaining > 0; position += 1) {
    if (formatted[position] !== ".") remaining -= 1;
  }
  return position;
}

/**
 * Campo de precio en pesos colombianos.
 *
 * El valor visible se agrupa por miles y conserva dos decimales; el valor que
 * viaja al formulario es un número limpio (`950000.00`). Así el formato de
 * lectura no altera la validación ni la persistencia.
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
    editValue(localizeCanonical(defaultValue)),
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
    const separator = amount.display.indexOf(",");
    const inputType =
      "inputType" in event.nativeEvent ? event.nativeEvent.inputType : "";
    if (separator !== -1) {
      const typedSeparator =
        field.value === amount.display.replace(",", ",,") ||
        field.value === amount.display.replace(",", ".,");
      const removedSeparator =
        typeof inputType === "string" &&
        inputType.startsWith("delete") &&
        field.value === amount.display.replace(",", "");
      if (typedSeparator || removedSeparator) {
        caret.current =
          separator + (inputType === "deleteContentBackward" ? 0 : 1);
        setAmount({ ...amount });
        return;
      }
    }
    update(field.value, field.selectionStart ?? field.value.length);
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const field = event.currentTarget;
    if (field.selectionStart !== 0 || field.selectionEnd !== field.value.length)
      return;
    const pasted = event.clipboardData.getData("text").trim();
    const localized = localizeCanonical(pasted);
    if (localized === pasted) return;
    event.preventDefault();
    update(localized, localized.length);
  }

  return (
    <>
      <input
        type="hidden"
        name={name}
        value={
          amount.integer
            ? `${amount.integer}.${amount.decimals.padEnd(2, "0")}`
            : ""
        }
      />
      <Input
        ref={input}
        id={id}
        type="text"
        inputMode="decimal"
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
