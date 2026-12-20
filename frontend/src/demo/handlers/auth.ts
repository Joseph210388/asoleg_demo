import { demoAuthDisabled, emptyResponse, errorResponse, type DemoHandler } from "@/demo/http";

/** Login, registro, solicitudes y mensajes: en la demo no se puede crear ni entrar a nada. */
export const authDisabled: DemoHandler = () => demoAuthDisabled();

/** No hay sesiones: quien pregunte «¿quién soy?» recibe un 401 como un visitante sin iniciar sesión. */
export const noSession: DemoHandler = () => errorResponse(401, "No hay sesión iniciada (versión demo). / Not signed in (demo version).");

/** El cierre de sesión es «dispara y olvida» en el cliente: basta con un 204. */
export const logout: DemoHandler = () => emptyResponse();
