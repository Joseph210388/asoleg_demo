import { InfoTooltip } from "@/components/ui/InfoTooltip";
import { TruncatedText } from "@/components/ui/TruncatedText";
import { MessageMemberLink } from "@/features/chat/MessageMemberLink";
import type { TeamContact } from "@/features/chat/chat.service";
import { useTeamContacts } from "@/features/chat/use-team-contacts";
import type { FirmStatsMember } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";
import { TablePagination } from "@/shared/table/TablePagination";
import { usePagination } from "@/shared/table/use-pagination";
import { useScrollReset } from "@/shared/table/use-scroll-reset";

function MemberActivity({ member }: { member: FirmStatsMember }) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const rows = [
    { label: t.statsTeamMessages, value: member.messages },
    { label: t.statsTeamOpen, value: member.open },
    { label: t.statsTeamUnread, value: member.unread },
  ];
  return (
    <span className="flex flex-col gap-1">
      {rows.map((row) => (
        <span key={row.label} className="flex justify-between gap-3">
          {row.label}
          <span className="font-semibold tabular-nums">{row.value}</span>
        </span>
      ))}
    </span>
  );
}

type MemberRowProps = { member: FirmStatsMember; contact: TeamContact | undefined };

function MemberRow({ member, contact }: MemberRowProps) {
  const { dictionary } = useI18n();
  return (
    <tr>
      <th scope="row" className="w-full max-w-0 border-r border-outline-variant/60 px-3 py-1 text-left font-medium [--cell-max:100%]">
        <TruncatedText>{member.name}</TruncatedText>
      </th>
      <td className="w-px px-1 py-1">
        <div className="flex items-center justify-center">
          {/* Sin conversación posible (la propia fila) se guarda el hueco para no descuadrar los iconos */}
          {contact ? <MessageMemberLink contact={contact} /> : <span aria-hidden className="size-9 shrink-0 pointer-coarse:size-11" />}
          <InfoTooltip standalone label={dictionary.professional.statsTeamInfo.replace("{name}", member.name)} content={<MemberActivity member={member} />} />
        </div>
      </td>
    </tr>
  );
}

type TeamActivityProps = {
  team: FirmStatsMember[];
  /** Despacho filtrado: la conversación se abre ahí siempre que se comparta */
  firmId: number | null;
};

/** Equipo del titular: a quién escribir y, bajo la «i», la carga de trabajo de cada uno. */
export function TeamActivity({ team, firmId }: TeamActivityProps) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const contacts = useTeamContacts();
  const pagination = usePagination(team, 10);
  const scrollRef = useScrollReset(pagination.page, pagination.pageSize);
  const findContact = (lawyerId: number) => {
    const shared = contacts.filter((contact) => contact.lawyerId === lawyerId);
    return shared.find((contact) => contact.firmId === firmId) ?? shared[0];
  };

  return (
    <article className="flex min-w-0 flex-col gap-3 rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-4 @4xl:absolute @4xl:inset-0 sm:p-5">
      <h3 id="firm-team-title" className="text-body-md font-semibold text-on-surface">{t.statsTeamTitle}</h3>
      {team.length === 0 ? (
        <p className="text-body-md text-on-surface-variant">{t.statsTeamEmpty}</p>
      ) : (
        // El scroll es de la tabla: título y paginador se quedan siempre a la vista
        <div ref={scrollRef} className="max-h-96 min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-xl border border-outline-variant/70 @4xl:max-h-none">
          <table aria-labelledby="firm-team-title" className="w-full border-separate border-spacing-0 text-body-md text-on-surface">
            <thead className="sticky top-0 z-10">
              <tr className="bg-primary-container text-sm text-on-primary">
                <th scope="col" className="border-r border-white/20 whitespace-nowrap px-3 py-2.5 text-left font-semibold">{t.statsTeamMember}</th>
                <th scope="col" className="w-px"><span className="sr-only">{t.statsTeamActions}</span></th>
              </tr>
            </thead>
            <tbody className="[&_tr:nth-child(even)]:bg-surface-container-low/60 [&_tr:not(:last-child)>*]:border-b [&_tr>*]:border-b-outline-variant/60">
              {pagination.pageRows.map((member) => (
                <MemberRow key={member.id} member={member} contact={findContact(member.id)} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      {team.length > 0 ? <TablePagination {...pagination} totalLabel={t.statsTeamTotal} className="mt-auto" /> : null}
    </article>
  );
}
