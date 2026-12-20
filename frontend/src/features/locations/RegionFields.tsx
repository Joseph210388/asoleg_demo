"use client";

import { useId } from "react";
import { ProvinceSelect } from "@/features/locations/ProvinceSelect";
import { TownSelect } from "@/features/locations/TownSelect";

type RegionFieldsProps = {
  province: string;
  town: string;
  onChange: (next: { province: string; town: string }) => void;
  provinceLabel: string;
  townLabel: string;
  fieldClass: string;
  labelClass: string;
  required?: boolean;
  disabled?: boolean;
  provinceError?: string | null;
  townError?: string | null;
};

/**
 * Provincia y población juntas. Se devuelven como dos celdas sueltas para que cada pantalla
 * las coloque en su propia rejilla.
 */
export function RegionFields({ province, town, onChange, provinceLabel, townLabel, fieldClass, labelClass, required, disabled, provinceError, townError }: RegionFieldsProps) {
  const id = useId();
  const mark = required ? <span className="text-error"> *</span> : null;

  return (
    <>
      <div className={`${labelClass} min-w-0`}>
        <label htmlFor={`${id}-province`}>
          {provinceLabel}
          {mark}
        </label>
        <ProvinceSelect
          id={`${id}-province`}
          value={province}
          error={provinceError}
          // Una población de otra provincia dejaría de tener sentido
          onChange={(next) => next !== province && onChange({ province: next, town: "" })}
          className={fieldClass}
          required={required}
          disabled={disabled}
        />
      </div>
      <div className={`${labelClass} min-w-0`}>
        <label htmlFor={`${id}-town`}>
          {townLabel}
          {mark}
        </label>
        <TownSelect
          id={`${id}-town`}
          province={province}
          value={town}
          error={townError}
          onChange={(next) => onChange({ province, town: next })}
          className={fieldClass}
          required={required}
          disabled={disabled}
        />
      </div>
    </>
  );
}
