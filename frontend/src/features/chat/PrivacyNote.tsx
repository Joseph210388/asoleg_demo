import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useI18n } from "@/i18n/I18nProvider";

export type PrivacyAudience = "client" | "lawyer" | "team";

type PrivacyNoteProps = { side?: PrivacyAudience; className?: string };

/** Avisa de quién puede leer la conversación: el cliente debe saberlo antes de escribir. */
export function PrivacyNote({ side = "client", className = "" }: PrivacyNoteProps) {
  const { dictionary } = useI18n();
  return (
    <p className={`flex items-center justify-center gap-1 text-center text-xs text-on-surface-variant ${className}`}>
      <MaterialIcon name="lock" className="shrink-0 text-base" />
      <span>{{ client: dictionary.chat.privacyClient, lawyer: dictionary.chat.privacyLawyer, team: dictionary.chat.privacyTeam }[side]}</span>
    </p>
  );
}
