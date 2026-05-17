const KEY = "rag_legall_guest";

export function isGuest(): boolean {
  try {
    return sessionStorage.getItem(KEY) === "true";
  } catch {
    return false;
  }
}

export function enterGuestMode(): void {
  try {
    sessionStorage.setItem(KEY, "true");
  } catch {
    // ignore — storage unavailable
  }
}

export function exitGuestMode(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
