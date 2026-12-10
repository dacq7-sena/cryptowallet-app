import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useApp } from "./hooks/useApp.js";
import Layout from "./components/Layout.jsx";
import Registro from "./pages/Registro.jsx";
import Login from "./pages/Login.jsx";
import Mercado from "./pages/Mercado.jsx";
import Detalle from "./pages/Detalle.jsx";
import Simular from "./pages/Simular.jsx";
import Portafolio from "./pages/Portafolio.jsx";
import Historial from "./pages/Historial.jsx";
import Aprender from "./pages/Aprender.jsx";
import Leccion from "./pages/Leccion.jsx";

/**
 * Ruta protegida (RF02): si no hay sesión, envía al ingreso y recuerda la página pedida
 * para volver a ella después de iniciar sesión.
 */
function Protegida({ children }) {
  const { usuario, verificando } = useApp();
  const { pathname } = useLocation();
  if (verificando) return <p className="cargando">Cargando tu cuenta...</p>;
  return usuario ? children : <Navigate to="/login" replace state={{ desde: pathname }} />;
}

/** Mapa de navegación de la aplicación (React Router). */
export default function App() {
  return (
    <Routes>
      {/* Páginas públicas */}
      <Route path="/registro" element={<Registro />} />
      <Route path="/login" element={<Login />} />
      {/* Páginas privadas: comparten el Layout (encabezado y menú) */}
      <Route
        element={
          <Protegida>
            <Layout />
          </Protegida>
        }
      >
        <Route path="/mercado" element={<Mercado />} />
        <Route path="/mercado/:simbolo" element={<Detalle />} />
        <Route path="/simular" element={<Simular />} />
        <Route path="/portafolio" element={<Portafolio />} />
        <Route path="/historial" element={<Historial />} />
        <Route path="/aprender" element={<Aprender />} />
        <Route path="/aprender/:id" element={<Leccion />} />
      </Route>
      {/* Cualquier otra dirección lleva al mercado (o al ingreso si no hay sesión) */}
      <Route path="*" element={<Navigate to="/mercado" replace />} />
    </Routes>
  );
}
