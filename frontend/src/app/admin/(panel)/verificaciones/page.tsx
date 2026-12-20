import { redirect } from "next/navigation";

/** Las solicitudes de alta se revisan en Abogados. */
export default function AdminApplicationsRedirect() {
  redirect("/admin/abogados");
}
