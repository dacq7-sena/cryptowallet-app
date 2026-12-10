import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useApp } from "../hooks/useApp.js";
import { Icono } from "./Iconos.jsx";

// Secciones del menú principal (mismas del prototipo).
const SECCIONES = [
  { ruta: "/mercado", texto: "Mercado", icono: "mercado" },
  { ruta: "/simular", texto: "Simular", icono: "simular" },
  { ruta: "/portafolio", texto: "Portafolio", icono: "portafolio" },
  { ruta: "/historial", texto: "Historial", icono: "historial" },
  { ruta: "/aprender", texto: "Aprender", icono: "aprender" },
];

/**
 * Estructura común de las páginas privadas: encabezado con logo, menú, usuario y Salir;
 * el contenido de cada página se dibuja en <Outlet />. En celular el menú pasa a una
 * barra inferior.
 */
export default function Layout() {
  const { usuario, cerrarSesion } = useApp();
  const navigate = useNavigate();
  const salir = () => {
    cerrarSesion();
    navigate("/login");
  };

  return (
    <div className="app">
      <a className="saltar" href="#contenido">
        Saltar al contenido
      </a>
      <header className="encabezado">
        <NavLink to="/mercado" className="marca" aria-label="CryptoWallet Educativa, ir al mercado">
          <span className="marca__logo" aria-hidden="true">
            ₵
          </span>
          CryptoWallet <span className="marca__sub">Educativa</span>
        </NavLink>
        <nav className="menu" aria-label="Menú principal">
          {SECCIONES.map((s) => (
            <NavLink key={s.ruta} to={s.ruta} className="menu__item">
              {s.texto}
            </NavLink>
          ))}
        </nav>
        <div className="encabezado__usuario">
          <span className="encabezado__nombre" title={usuario.correo}>
            {usuario.nombre.split(" ")[0]}
          </span>
          <button type="button" className="boton boton--fantasma boton--chico" onClick={salir}>
            Salir
          </button>
        </div>
      </header>

      <main id="contenido" className="contenido" tabIndex={-1}>
        <Outlet />
      </main>

      <nav className="barra-movil" aria-label="Menú principal móvil">
        {SECCIONES.filter((s) => s.ruta !== "/historial").map((s) => (
          <NavLink key={s.ruta} to={s.ruta} className="barra-movil__item">
            <Icono nombre={s.icono} />
            <span>{s.texto}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
