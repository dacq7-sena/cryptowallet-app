import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App.jsx";
import { LimiteErrores } from "./components/LimiteErrores.jsx";
import { AppProvider } from "./context/AppContext.jsx";
import "./styles/global.css";

// Punto de entrada. Orden de envoltura:
// StrictMode (avisos en desarrollo) > LimiteErrores (captura fallos) > HashRouter (navegación)
// > AppProvider (estado global) > App (rutas).
// HashRouter (#/ruta) permite abrir la aplicación compilada sin configurar el servidor.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <LimiteErrores>
      <HashRouter>
        <AppProvider>
          <App />
        </AppProvider>
      </HashRouter>
    </LimiteErrores>
  </StrictMode>,
);
