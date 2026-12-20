import { Suspense } from "react";
import { LawyerMessagesSection } from "@/features/chat/LawyerMessagesSection";

export default function ProfesionalMensajesPage() {
  // Suspense: el contenido lee ?consulta= de la URL y Next lo exige para prerenderizar
  return (
    <Suspense>
      <LawyerMessagesSection />
    </Suspense>
  );
}
