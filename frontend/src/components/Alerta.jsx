import { Icono } from "./Iconos.jsx";

const ICONOS = { error: "alerta", exito: "check", info: "alerta" };

/**
 * Mensaje de estado con color e ícono según el tipo. Los errores usan role="alert" para
 * que se anuncien de inmediato; los demás, role="status".
 */
export function Alerta({ tipo = "info", children }) {
  return (
    <p className={`alerta alerta--${tipo}`} role={tipo === "error" ? "alert" : "status"}>
      <Icono nombre={ICONOS[tipo]} tam={18} /> {children}
    </p>
  );
}
