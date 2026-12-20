import { apiFetch, getErrorMessage } from "@/lib/api";
import { API_PATHS } from "@/lib/constants";
import type { LawyerApplicationValues } from "@/features/landing/eres-abogado/LawyerApplicationForm";

export type SolicitudProfesionalResponse = {
  id: number;
  email: string;
  estado: string;
};

/** Envía la solicitud de alta profesional (sin contraseña). */
export async function submitLawyerApplication(
  values: LawyerApplicationValues,
): Promise<{ ok: true; data: SolicitudProfesionalResponse } | { ok: false; error: string }> {
  const categoriaId = Number(values.categoriaId);
  if (!Number.isFinite(categoriaId) || categoriaId < 1) {
    return { ok: false, error: "Selecciona una especialidad válida." };
  }

  const { data, ok } = await apiFetch<SolicitudProfesionalResponse>(
    API_PATHS.solicitudesProfesional,
    {
      method: "POST",
      body: JSON.stringify({
        nombre: values.nombre.trim(),
        apellidos: values.apellidos.trim(),
        email: values.email.trim().toLowerCase(),
        colegio: values.colegio,
        numColegiado: values.numColegiado.trim(),
        dni: values.dni.trim(),
        categoriaId,
        practica: values.practica.trim() || undefined,
        provincia: values.provincia.trim(),
        ciudad: values.ciudad.trim(),
      }),
    },
  );

  if (!ok || !data) {
    return {
      ok: false,
      error: getErrorMessage(data, "No se pudo enviar la solicitud."),
    };
  }
  return { ok: true, data };
}

export async function activateProfesionalAccount(
  token: string,
  password: string,
): Promise<{ ok: true; email: string } | { ok: false; error: string }> {
  const { data, ok } = await apiFetch<{ activated: true; email: string }>(
    API_PATHS.auth.activateProfesional,
    {
      method: "POST",
      body: JSON.stringify({ token, password }),
    },
  );
  if (!ok || !data?.activated) {
    return {
      ok: false,
      error: getErrorMessage(data, "No se pudo crear la contraseña."),
    };
  }
  return { ok: true, email: data.email };
}
