import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import type { TeamContact } from "@/features/chat/chat.service";
import { teamContactKey } from "@/features/chat/chat.service";
import { useI18n } from "@/i18n/I18nProvider";

/** Botón que abre la conversación interna con un compañero. */
export function MessageMemberLink({ contact }: { contact: TeamContact }) {
  const { dictionary } = useI18n();
  const label = dictionary.chat.messageMember.replace("{name}", contact.name);
  return (
    <Link href={`/profesional/mensajes?equipo=${teamContactKey(contact)}`} aria-label={label} title={label} className="flex size-9 pointer-coarse:size-11 shrink-0 items-center justify-center rounded-md text-on-surface-variant outline-none hover:bg-surface-container hover:text-primary focus-visible:ring-2 focus-visible:ring-primary">
      <MaterialIcon name="chat" className="text-xl" />
    </Link>
  );
}
