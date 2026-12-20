import { redirect } from "next/navigation";

/** Roles se gestionan desde Configuración. */
export default function AdminRolesRoute() {
  redirect("/admin/configuracion");
}
