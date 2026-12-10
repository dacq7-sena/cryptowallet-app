import { useMemo, useState } from "react";
import { usePrecios } from "../hooks/usePrecios.js";
import { AppContext } from "./contexto.js";
import * as api from "../servicios/api.js";
import { aplicarOperacion, validarOperacion, valorPosiciones } from "../servicios/reglas.js";
import { formatoCantidad } from "../utils/formato.js";

/**
 * Proveedor del estado global: sesión del usuario, precios y acciones del simulador.
 * Se comparte con Context porque lo usan casi todas las páginas (RF02, RF03, RF05-RF07).
 */
export function AppProvider({ children }) {
  // Al recargar la página se recupera la sesión guardada.
  const [usuario, setUsuario] = useState(() => api.obtenerSesion());
  const [mensaje, setMensaje] = useState(null);
  const { precios: detallePrecios, enVivo, actualizado } = usePrecios();

  // Mapa simple { BTC: 97250, ... }; useMemo evita recalcularlo en cada renderizado.
  const precios = useMemo(
    () => Object.fromEntries(Object.entries(detallePrecios).map(([s, d]) => [s, d.precio])),
    [detallePrecios],
  );

  /** Actualiza el usuario en memoria y en el almacenamiento. */
  const actualizarUsuario = (nuevo) => {
    setUsuario(nuevo);
    api.guardarUsuario(nuevo);
  };

  const iniciarSesion = async (correo, contrasena) => {
    const cuenta = await api.iniciarSesion(correo, contrasena);
    setUsuario(cuenta);
  };

  const cerrarSesion = () => {
    api.cerrarSesion();
    setUsuario(null);
  };

  /**
   * Registra una compra o venta (RF05). Vuelve a validar con el precio del momento, por si
   * cambió mientras el usuario confirmaba. Devuelve un mensaje de error o null.
   */
  const registrarOperacion = ({ tipo, simbolo, cantidad }) => {
    const precio = precios[simbolo];
    const problema = validarOperacion({
      tipo,
      cantidad,
      precio,
      saldo: usuario.saldo,
      tenencia: usuario.posiciones[simbolo] || 0,
    });
    if (problema) return problema;
    const fecha = new Date().toISOString();
    actualizarUsuario(aplicarOperacion(usuario, { tipo, simbolo, cantidad, precio, fecha }));
    setMensaje(
      `${tipo === "COMPRA" ? "Compra" : "Venta"} de ${formatoCantidad(cantidad)} ${simbolo} registrada con éxito.`,
    );
    return null;
  };

  /** Marca una lección como leída (RF08). */
  const marcarLeida = (id) => {
    if (!usuario.leidas.includes(id)) actualizarUsuario({ ...usuario, leidas: [...usuario.leidas, id] });
  };

  const valorPortafolio = usuario ? valorPosiciones(usuario.posiciones, precios) : 0;

  const valor = {
    usuario,
    precios,
    detallePrecios,
    enVivo,
    actualizado,
    valorPortafolio,
    mensaje,
    setMensaje,
    registrar: api.registrarUsuario,
    iniciarSesion,
    cerrarSesion,
    registrarOperacion,
    marcarLeida,
  };
  return <AppContext.Provider value={valor}>{children}</AppContext.Provider>;
}
