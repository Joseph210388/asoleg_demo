"use client";

import { useEffect, useState, type SelectHTMLAttributes } from "react";
import { getPublicApiBase } from "@/features/auth/shared/public-api";

type BarAssociationSelectProps = SelectHTMLAttributes<HTMLSelectElement> & { placeholder: string };

/** Desplegable de Colegios de Abogados; la lista la da el servidor, que es quien la valida. */
export function BarAssociationSelect({ placeholder, value, ...props }: BarAssociationSelectProps) {
  const [options, setOptions] = useState<string[]>([]);

  useEffect(() => {
    const base = getPublicApiBase();
    if (!base) return;
    let active = true;
    fetch(`${base}/public/colegios-abogados`)
      .then((res) => (res.ok ? (res.json() as Promise<string[]>) : []))
      .then((list) => active && setOptions(list))
      .catch(() => {
        // Sin lista no se puede enviar: el campo es obligatorio y el navegador avisa
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <select {...props} value={value}>
      <option value="">{placeholder}</option>
      {/* Conserva el valor guardado mientras llega la lista */}
      {value && !options.includes(String(value)) ? <option value={value}>{value}</option> : null}
      {options.map((name) => (
        <option key={name} value={name}>
          {name}
        </option>
      ))}
    </select>
  );
}
