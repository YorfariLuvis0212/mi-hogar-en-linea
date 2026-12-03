"use client";

import { useState, type ChangeEvent, type FocusEvent } from "react";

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
  const clean = raw.replace(/\./g, "").replace(/[^\d,]/g, "");
  const [integer = "", decimals = ""] = clean.split(",");
  return {
    integer: integer.replace(/^0+(?=\d)/, "").slice(0, 9),
    decimals: decimals.slice(0, 2),
  };
}

/**
 * Los valores iniciales llegan de la base de datos como `950000.00` (punto
 * decimal), mientras que lo que escribe la persona usa punto de miles y coma
 * decimal. Se distinguen aquí para no convertir 950.000 en 95.000.000.
 */
function splitInitial(raw: string) {
  const decimal = raw.trim().match(/^(\d+)\.(\d{1,2})$/);
  if (decimal) {
    return {
      integer: decimal[1].replace(/^0+(?=\d)/, "").slice(0, 9),
      decimals: decimal[2].padEnd(2, "0"),
    };
  }
  return splitRaw(raw);
}

function group(integer: string) {
  return integer.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function withDecimals(integer: string, decimals: string, force: boolean) {
  if (!integer) return "";
  if (!force && !decimals) return group(integer);
  return `${group(integer)},${decimals.padEnd(2, "0").slice(0, 2)}`;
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
  const initial = splitInitial(defaultValue);
  const [integer, setInteger] = useState(initial.integer);
  const [decimals, setDecimals] = useState(initial.decimals);
  const [display, setDisplay] = useState(
    withDecimals(initial.integer, initial.decimals, true),
  );

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.value;
    const parsed = splitRaw(next);
    setInteger(parsed.integer);
    setDecimals(parsed.decimals);
    setDisplay(
      parsed.integer
        ? group(parsed.integer) + (next.includes(",") ? "," + parsed.decimals : "")
        : "",
    );
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    setDisplay(withDecimals(integer, decimals, true));
    event.currentTarget.setSelectionRange?.(
      withDecimals(integer, decimals, true).length,
      withDecimals(integer, decimals, true).length,
    );
  }

  return (
    <>
      <input
        type="hidden"
        name={name}
        value={integer ? `${integer}.${decimals.padEnd(2, "0")}` : ""}
      />
      <Input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={display}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        required={required}
        aria-required={required || undefined}
        {...accessibility}
      />
    </>
  );
}
