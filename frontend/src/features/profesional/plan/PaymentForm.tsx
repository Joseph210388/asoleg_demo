"use client";

import { useState, type FormEvent } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { findCardError, TEST_CARD_NUMBER, type CardForm } from "@/features/profesional/plan/simulated-card";
import { FieldError } from "@/components/ui/FieldError";
import { useI18n } from "@/i18n/I18nProvider";
import { useFormComplete } from "@/lib/use-form-complete";

const inputClass = "min-h-11 w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3 text-body-md font-normal text-on-surface";
const labelClass = "flex flex-col gap-1.5 text-label-caps uppercase text-on-surface-variant";
/** SEPA y Apple/Google aún no existen: se enseñan desactivados. */
const METHODS = [
  { id: "card", icon: "credit_card", label: null },
  { id: "sepa", icon: "account_balance", label: "SEPA" },
  { id: "wallet", icon: "smartphone", label: "Apple / Google" },
] as const;
const CARD_BRANDS = ["VISA", "MC", "AMEX"];
const COUNTRIES = ["ES", "PT", "FR", "IT", "DE", "GB", "US", "MX", "AR", "CO", "VE"];

type PaymentFormProps = {
  holderName: string;
  processing: boolean;
  submitLabel: string;
  onPay: () => void;
};

/** Formulario del pago simulado: los datos de la tarjeta no salen del navegador. */
export function PaymentForm({ holderName, processing, submitLabel, onPay }: PaymentFormProps) {
  const { dictionary, locale } = useI18n();
  const t = dictionary.professional;
  // Viene relleno con la tarjeta de prueba porque es la única que se admite
  const [card, setCard] = useState<CardForm>({ number: TEST_CARD_NUMBER, expiry: "12/30", cvc: "123" });
  const countryNames = new Intl.DisplayNames([locale], { type: "region" });
  const { formRef, complete } = useFormComplete();
  const [cardError, setCardError] = useState<keyof CardForm | null>(null);
  const errorTexts = { number: t.cardNumberError, expiry: t.cardExpiryError, cvc: t.cardCvcError };
  const errorOf = (field: keyof CardForm) => (cardError === field ? errorTexts[field] : null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const error = findCardError(card);
    if (error) {
      setCardError(error);
      return;
    }
    setCardError(null);
    onPay();
  };

  const footer = [t.paymentLocalData, t.paymentNoCharge, t.paymentChangeAnytime];

  return (
    <form ref={formRef} onSubmit={submit} className="flex flex-col gap-4 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-sm sm:p-6" noValidate>
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-label-caps uppercase text-on-surface-variant">{t.paymentMethod}</legend>
        <div className="grid grid-cols-3 gap-1 rounded-lg border border-outline-variant/60 bg-surface-container-low p-1">
          {METHODS.map((method) => {
            const active = method.id === "card";
            return (
              <button
                key={method.id}
                type="button"
                disabled={!active}
                aria-pressed={active}
                title={active ? undefined : t.perkSoon}
                className={`flex min-h-11 flex-col items-center justify-center gap-1 rounded-md px-1 text-sm sm:flex-row sm:gap-2 ${
                  active ? "bg-surface-container-lowest font-semibold text-on-surface shadow-sm" : "text-on-surface-variant/60"
                }`}
              >
                <MaterialIcon name={method.icon} className="text-lg" />
                {method.label ?? t.paymentMethodCard}
              </button>
            );
          })}
        </div>
      </fieldset>

      <label className={labelClass}>
        {t.cardName}
        <input className={inputClass} defaultValue={holderName} autoComplete="off" />
      </label>

      <label className={labelClass}>
        <span className="flex items-center justify-between gap-2">
          {t.cardNumber}
          <span aria-hidden className="flex gap-1">
            {CARD_BRANDS.map((brand) => (
              <span key={brand} className="rounded border border-outline-variant/60 bg-surface-container-low px-1.5 text-[10px] font-semibold">
                {brand}
              </span>
            ))}
          </span>
        </span>
        <span className="relative block">
          <input className={`${inputClass} pr-10`} value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value })} inputMode="numeric" autoComplete="off" maxLength={19} required />
          <MaterialIcon name="lock" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-lg" />
        </span>
        <FieldError error={errorOf("number")} />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className={labelClass}>
          {t.cardExpiry}
          <input className={inputClass} value={card.expiry} onChange={(e) => setCard({ ...card, expiry: e.target.value })} autoComplete="off" maxLength={5} required />
          <FieldError error={errorOf("expiry")} />
        </label>
        <label className={labelClass}>
          CVC
          <input className={inputClass} value={card.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value })} inputMode="numeric" autoComplete="off" maxLength={3} required />
          <FieldError error={errorOf("cvc")} />
        </label>
      </div>

      <label className={labelClass}>
        {t.cardCountry}
        <select className={inputClass} defaultValue="ES">
          {COUNTRIES.map((code) => (
            <option key={code} value={code}>
              {countryNames.of(code)}
            </option>
          ))}
        </select>
      </label>

      {/* Guardar tarjeta y datos fiscales todavía no se almacenan */}
      {[t.paymentSaveCard, t.paymentBillingData].map((label) => (
        <label key={label} className="flex items-center gap-2 border-t border-outline-variant/60 pt-3 text-body-md text-on-surface-variant/70">
          <input type="checkbox" disabled className="size-4 shrink-0" />
          <span className="flex-1">{label}</span>
          <span className="text-label-caps uppercase">{t.perkSoon}</span>
        </label>
      ))}

      <button type="submit" disabled={processing || !complete} className="flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary-container px-4 text-center text-body-md font-semibold text-on-primary disabled:opacity-60">
        <MaterialIcon name="lock" className="shrink-0 text-lg" />
        {submitLabel}
      </button>

      <ul className="flex flex-col gap-2 text-sm text-on-surface-variant sm:flex-row sm:justify-between">
        {footer.map((text) => (
          <li key={text} className="flex items-center gap-1.5">
            <MaterialIcon name="verified_user" className="shrink-0 text-base" />
            {text}
          </li>
        ))}
      </ul>
    </form>
  );
}
