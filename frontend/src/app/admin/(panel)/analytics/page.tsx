import { redirect } from "next/navigation";

/** Analytics vive en el dashboard; mantenemos la ruta por enlaces antiguos. */
export default function AdminAnalyticsRoute() {
  redirect("/admin/dashboard");
}
