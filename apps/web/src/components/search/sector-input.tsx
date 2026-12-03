"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";

export function SectorInput({
  id,
  sectors,
  defaultValue,
}: {
  id: string;
  sectors: string[];
  defaultValue: string;
}) {
  return (
    <Autocomplete.Root
      name="sector"
      items={sectors}
      defaultValue={defaultValue}
      openOnInputClick
    >
      <Autocomplete.Input
        id={id}
        autoComplete="off"
        maxLength={100}
        placeholder="Todo Quibdó"
      />
      <Autocomplete.Portal>
        <Autocomplete.Positioner className="z-50" sideOffset={6}>
          <Autocomplete.Popup className="sector-suggestions">
            <Autocomplete.List>
              {(sector: string) => (
                <Autocomplete.Item
                  key={sector}
                  value={sector}
                  className="sector-option"
                >
                  {sector}
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  );
}
