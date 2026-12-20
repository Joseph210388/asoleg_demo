"use client";

import { useEffect, useState } from "react";
import { teamChatService, type TeamContact } from "@/features/chat/chat.service";

/**
 * Compañeros a los que se puede escribir, uno por despacho compartido.
 * Lo decide el servidor: mismo equipo, en activo y con chat en el plan.
 */
export function useTeamContacts(): TeamContact[] {
  const [contacts, setContacts] = useState<TeamContact[]>([]);
  useEffect(() => {
    let active = true;
    teamChatService
      .list()
      .then((list) => active && setContacts(list))
      // Sin la lista simplemente no se ofrece el botón de escribir
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);
  return contacts;
}
