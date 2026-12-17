"use client";

import "leaflet/dist/leaflet.css";

import { useEffect, useRef, useState } from "react";
import { LocateFixed, X } from "lucide-react";
import type { Map as LeafletMap, Marker } from "leaflet";

import { Button } from "@/components/ui/button";

/** Centro de Quibdó (barrio Centro) cuando no hay un pin previo. */
const DEFAULT_VIEW = { lat: 5.6919, lng: -76.6583 };
const PIN_ZOOM = 16;
const CITY_ZOOM = 12;

export type MapPoint = { lat: number; lng: number };

/**
 * Selector de ubicación sobre OpenStreetMap.
 *
 * Escribe las coordenadas en dos campos ocultos (`latitude` y `longitude`) que
 * viajan con el formulario. El pin se publica como referencia aproximada del
 * sector: la dirección exacta sigue guardándose aparte y solo la ven el dueño y
 * los moderadores. Leaflet se carga al montar para no pesar en la primera
 * pintura, y la rueda no hace zoom para no secuestrar el desplazamiento.
 */
export function LocationPicker({ initial }: { initial: MapPoint | null }) {
  const [point, setPoint] = useState<MapPoint | null>(initial);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const start = useRef(point);
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const marker = useRef<Marker | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = await import("leaflet");
      if (cancelled || !container.current) return;
      const origin = start.current ?? DEFAULT_VIEW;
      const instance = L.map(container.current, {
        center: [origin.lat, origin.lng],
        zoom: start.current ? PIN_ZOOM : CITY_ZOOM,
        scrollWheelZoom: false,
      });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(instance);
      instance.on("click", (event) => {
        setPoint({ lat: event.latlng.lat, lng: event.latlng.lng });
      });
      map.current = instance;
      setReady(true);
    })();
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
      marker.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    (async () => {
      const L = await import("leaflet");
      if (cancelled || !map.current) return;
      marker.current?.remove();
      marker.current = null;
      if (!point) return;
      const icon = L.divIcon({
        className: "location-pin",
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      marker.current = L.marker([point.lat, point.lng], {
        icon,
        draggable: true,
      })
        .addTo(map.current)
        .on("dragend", () => {
          const position = marker.current?.getLatLng();
          if (position) setPoint({ lat: position.lat, lng: position.lng });
        });
    })();
    return () => {
      cancelled = true;
    };
  }, [point, ready]);

  function locate() {
    if (!navigator.geolocation) {
      setMessage("Tu navegador no comparte la ubicación. Toca el mapa.");
      return;
    }
    setMessage("Buscando tu ubicación…");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const next = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setPoint(next);
        map.current?.setView([next.lat, next.lng], PIN_ZOOM);
        setMessage("");
      },
      () => {
        setMessage(
          "No pudimos obtener tu ubicación. Toca el mapa para marcarla.",
        );
      },
      { enableHighAccuracy: false, timeout: 8000 },
    );
  }

  const readout = point
    ? `Pin en ${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}`
    : "Sin ubicación marcada. Toca el mapa para marcar el sector.";

  return (
    <div className="location-picker">
      <div
        ref={container}
        className="location-map"
        role="img"
        aria-label="Mapa para marcar la ubicación de la vivienda"
      />
      <input
        type="hidden"
        name="latitude"
        value={point ? point.lat.toFixed(6) : ""}
      />
      <input
        type="hidden"
        name="longitude"
        value={point ? point.lng.toFixed(6) : ""}
      />
      <div className="location-actions">
        <Button type="button" variant="outline" size="sm" onClick={locate}>
          <LocateFixed />
          Usar mi ubicación
        </Button>
        {point ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setPoint(null)}
          >
            <X />
            Quitar pin
          </Button>
        ) : null}
      </div>
      <p className="location-readout" aria-live="polite">
        {readout}
      </p>
      {message ? (
        <p className="location-message" role="status">
          {message}
        </p>
      ) : null}
    </div>
  );
}
