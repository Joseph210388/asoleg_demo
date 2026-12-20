import { ClienteAuthGate } from "@/features/auth/cliente/cliente-auth-gate";
import { ClientMessagesContent } from "@/features/chat/ClientMessagesContent";
import { PublicSiteShell } from "@/features/landing/shell/PublicSiteShell";

export default function ClienteMensajesPage() {
  return (
    <PublicSiteShell>
      <ClienteAuthGate>
        <ClientMessagesContent />
      </ClienteAuthGate>
    </PublicSiteShell>
  );
}
