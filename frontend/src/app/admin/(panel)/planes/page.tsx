import { redirect } from "next/navigation";

/** Planes se gestionan desde Configuración. */
export default function AdminPlanesRoute() {
  redirect("/admin/configuracion");
}
