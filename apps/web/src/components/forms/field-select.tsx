"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type FieldSelectProps = {
  id: string;
  name: string;
  options: { value: string; label: string }[];
  defaultValue: string;
  required?: boolean;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

export function FieldSelect({
  id,
  name,
  options,
  defaultValue,
  required,
  ...accessibility
}: FieldSelectProps) {
  const selected = options.some((option) => option.value === defaultValue)
    ? defaultValue
    : options[0]?.value;

  return (
    <Select
      name={name}
      items={options}
      defaultValue={selected}
      required={required}
    >
      <SelectTrigger
        id={id}
        aria-labelledby={id + "-label"}
        className="field-select"
        {...accessibility}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        align="start"
        alignItemWithTrigger={false}
        className="field-select-popup"
      >
        {options.map(({ value, label }) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
