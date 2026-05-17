import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import keycloak from "./auth/keycloak";
import { isGuest } from "./auth/guest";

async function bootstrap() {
  let initFailed = false;

  if (!isGuest()) {
    try {
      await keycloak.init({
        onLoad: "check-sso",
        pkceMethod: "S256",
        silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
        checkLoginIframe: false,
      });

      keycloak.onTokenExpired = () => {
        keycloak.updateToken(30).catch(() => keycloak.login());
      };
    } catch (err) {
      console.error("Keycloak init failed:", err);
      initFailed = true;
    }
  }

  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App keycloakError={initFailed} />
    </StrictMode>
  );
}

bootstrap();
