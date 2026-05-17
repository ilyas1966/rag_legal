import keycloak from "../auth/keycloak";
import { isGuest } from "../auth/guest";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function apiFetch(path: string, init: RequestInit = {}) {
  const guest = isGuest();

  if (!guest && keycloak.authenticated) {
    try {
      await keycloak.updateToken(30);
    } catch {
      keycloak.login();
      throw new Error("Session expired");
    }
  }

  const headers = new Headers(init.headers);
  if (guest) {
    headers.set("X-Guest", "true");
  } else if (keycloak.token) {
    headers.set("Authorization", `Bearer ${keycloak.token}`);
  }
  const isFormDataBody =
    typeof FormData !== "undefined" && init.body instanceof FormData;
  if (!headers.has("Content-Type") && init.body && !isFormDataBody) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...init, headers });
  if (res.status === 401 && !guest) keycloak.login();
  return res;
}
