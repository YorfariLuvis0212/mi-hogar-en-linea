"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { useState } from "react";

import { foldText, highlightSegments } from "@/lib/highlight";

export function SectorInput({
  id,
  sectors,
  defaultValue,
}: {
  id: string;
  sectors: string[];
  defaultValue: string;
}) {
  const [query, setQuery] = useState(defaultValue);

  return (
    <Autocomplete.Root
      name="sector"
      items={sectors}
      value={query}
      onValueChange={(value) => setQuery(value)}
      openOnInputClick
      filter={(sector, input) =>
        foldText(String(sector)).includes(foldText(input))
      }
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
                  {highlightSegments(sector, query).map((segment, index) =>
                    segment.match ? (
                      <mark className="search-mark" key={index}>
                        {segment.text}
                      </mark>
                    ) : (
                      <span key={index}>{segment.text}</span>
                    ),
                  )}
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
            <Autocomplete.Empty>
              <p className="sector-empty">Sin barrios con ese nombre.</p>
            </Autocomplete.Empty>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  );
}
