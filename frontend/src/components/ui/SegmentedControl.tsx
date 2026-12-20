type SegmentedControlProps<T extends string | number> = {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** Elección entre pocas opciones excluyentes, todas a la vista. */
export function SegmentedControl<T extends string | number>({ label, options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex rounded-xl border border-outline-variant bg-surface-container-lowest p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`min-h-11 min-w-0 flex-auto rounded-lg px-1.5 text-xs sm:px-4 sm:text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary ${value === option.value ? "bg-primary-container text-on-primary" : "text-on-surface-variant hover:bg-surface-container"}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
