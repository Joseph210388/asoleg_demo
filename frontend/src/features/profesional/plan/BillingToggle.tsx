import type { BillingCycle } from "@/features/planes/plans.service";

type BillingToggleProps = {
  value: BillingCycle;
  onChange: (value: BillingCycle) => void;
  labels: { group: string; monthly: string; yearly: string };
};

/** Selector de facturación mensual o anual. */
export function BillingToggle({ value, onChange, labels }: BillingToggleProps) {
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container-low p-1" role="group" aria-label={labels.group}>
      {(["monthly", "yearly"] as const).map((cycle) => (
        <button
          key={cycle}
          type="button"
          aria-pressed={value === cycle}
          onClick={() => onChange(cycle)}
          className={`min-h-10 rounded-full px-5 text-body-md font-medium transition-colors ${
            value === cycle ? "bg-primary-container text-on-primary shadow-sm" : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          {labels[cycle]}
        </button>
      ))}
    </div>
  );
}
