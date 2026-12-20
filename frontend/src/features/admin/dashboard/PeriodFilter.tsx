"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { DROPDOWN_OPTION_CLASS, DROPDOWN_SEARCH_SIZE, DROPDOWN_TRIGGER_SIZE } from "@/components/ui/dropdown-styles";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { SlidingLevels } from "@/components/ui/SlidingLevels";
import { useI18n } from "@/i18n/I18nProvider";
import { madridToday, PERIOD_PRESETS, type DateRange, type PeriodSelection } from "./period";
import { formatRange } from "./period-format";

const rowClass =
  `${DROPDOWN_OPTION_CLASS} text-on-surface outline-none transition-colors hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary`;

type CustomRangeFormProps = {
  initial: DateRange;
  onApply: (range: DateRange) => void;
};

function CustomRangeForm({ initial, onApply }: CustomRangeFormProps) {
  const t = useI18n().dictionary.admin.metrics.period;
  const [range, setRange] = useState(initial);
  const today = madridToday(new Date());
  const inverted = Boolean(range.desde && range.hasta && range.desde > range.hasta);
  const valid = Boolean(range.desde && range.hasta) && !inverted;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (valid) onApply(range);
  };
  const field = (key: keyof DateRange, label: string) => (
    <label className="flex flex-col gap-1 text-body-sm text-on-surface-variant">
      {label}
      <input
        type="date"
        value={range[key]}
        min="2000-01-01"
        max={today}
        required
        aria-invalid={inverted}
        onChange={(event) => setRange({ ...range, [key]: event.target.value })}
        className={`${DROPDOWN_SEARCH_SIZE} border border-outline-variant bg-surface-container-low text-on-surface outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/15`}
      />
    </label>
  );

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 px-1.5 pb-1.5">
      {field("desde", t.from)}
      {field("hasta", t.to)}
      {inverted ? (
        <p role="alert" className="px-1 text-xs text-error">
          {t.invalidRange}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={!valid}
        className={`${DROPDOWN_TRIGGER_SIZE} rounded-lg bg-primary-container px-3 font-semibold text-on-primary outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50`}
      >
        {t.apply}
      </button>
    </form>
  );
}

type PeriodFilterProps = {
  value: PeriodSelection;
  onChange: (value: PeriodSelection) => void;
};

/** Desplegable del periodo: en el primer nivel los periodos y, con un empuje, el rango personalizado. */
export function PeriodFilter({ value, onChange }: PeriodFilterProps) {
  const { locale, dictionary } = useI18n();
  const t = dictionary.admin.metrics.period;
  const [open, setOpen] = useState(false);
  const [nested, setNested] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const customButton = useRef<HTMLButtonElement>(null);
  const wasNested = useRef(false);

  useEffect(() => {
    if (!open) return;
    const close = () => {
      setOpen(false);
      setNested(false);
    };
    // Sirve para el clic fuera y para salir con el tabulador: en ambos casos el panel no debe quedarse abierto
    const closeOutside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    // Escape retrocede primero del rango a la lista de periodos y después cierra
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      event.preventDefault();
      if (nested) return setNested(false);
      close();
      trigger.current?.focus();
    };
    window.addEventListener("pointerdown", closeOutside);
    window.addEventListener("focusin", closeOutside);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("pointerdown", closeOutside);
      window.removeEventListener("focusin", closeOutside);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open, nested]);

  // Al cambiar de nivel el botón pulsado queda inerte: el foco pasa al nivel nuevo
  useEffect(() => {
    if (nested === wasNested.current) return;
    wasNested.current = nested;
    if (open) (nested ? backButton : customButton).current?.focus({ preventScroll: true });
  }, [nested, open]);

  const select = (selection: PeriodSelection) => {
    onChange(selection);
    setOpen(false);
    setNested(false);
    trigger.current?.focus();
  };
  const toggleOpen = () => {
    setOpen(!open);
    setNested(false);
  };

  const label = value.id === "custom" ? formatRange(value, locale) : t[value.id];

  return (
    <div ref={root} className="min-w-0 max-w-full sm:relative">
      <button
        ref={trigger}
        type="button"
        onClick={toggleOpen}
        aria-expanded={open}
        aria-label={`${t.label}: ${label}`}
        className={`${DROPDOWN_TRIGGER_SIZE} inline-flex w-full min-w-0 items-center gap-2 rounded-xl border border-outline-variant bg-surface-container-lowest px-3 font-medium text-on-surface shadow-[0_4px_16px_rgba(13,28,50,0.04)] outline-none focus-visible:ring-2 focus-visible:ring-primary`}
      >
        <MaterialIcon name="calendar_month" className="text-lg text-primary-container" />
        <span className="min-w-0 truncate tabular-nums">{label}</span>
        <MaterialIcon name={open ? "expand_less" : "expand_more"} className="text-lg" />
      </button>

      {/* En móvil el botón no llega al borde: el panel se ancla a la fila entera para no salirse por la izquierda */}
      {open ? (
        <div className="absolute right-0 top-full z-30 mt-2 w-[min(15rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-xl">
          <SlidingLevels
            fitHeight
            nested={nested}
            levelClassName="p-1"
            first={
              <div className="max-h-[min(60vh,24rem)] overflow-y-auto overscroll-contain">
                {(["all", ...PERIOD_PRESETS] as const).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => select({ id })}
                    aria-current={value.id === id}
                    className={`${rowClass} justify-between ${value.id === id ? "font-semibold" : ""}`}
                  >
                    {t[id]}
                    {value.id === id ? <MaterialIcon name="check" className="text-lg text-primary-container" /> : null}
                  </button>
                ))}
                <button
                  ref={customButton}
                  type="button"
                  onClick={() => setNested(true)}
                  aria-current={value.id === "custom"}
                  className={`${rowClass} justify-between ${value.id === "custom" ? "font-semibold" : ""}`}
                >
                  {t.custom}
                  <MaterialIcon name="chevron_right" className="text-lg text-on-surface-variant" />
                </button>
              </div>
            }
            second={
              <div className="flex flex-col gap-1">
                <button ref={backButton} type="button" onClick={() => setNested(false)} className={`${rowClass} font-semibold`}>
                  <MaterialIcon name="arrow_back" className="text-lg text-on-surface-variant" />
                  {t.custom}
                </button>
                <CustomRangeForm
                  initial={value.id === "custom" ? { desde: value.desde, hasta: value.hasta } : { desde: "", hasta: "" }}
                  onApply={(range) => select({ id: "custom", ...range })}
                />
              </div>
            }
          />
        </div>
      ) : null}
    </div>
  );
}
