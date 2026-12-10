import { useEffect, useMemo, useState } from "react";
import { usePrecios } from "../hooks/usePrecios.js";
import { AppContext } from "./contexto.js";
import * as api from "../servicios/api.js";
import { validarOperacion, valorPosiciones } from "../servicios/reglas.js";
import { formatoCantidad } from "../utils/formato.js";

/**
 * Proveedor del estado global: sesión del usuario, precios y acciones del simulador.
 * Integra el front-end con la API REST: cada acción llama al back-end y, cuando responde,
 * vuelve a cargar los datos del usuario para que la interfaz muestre lo guardado en MySQL.
 */
export function AppProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  // Mientras se recupera la sesión guardada no se decide si mostrar el ingreso.
  const [verificando, setVerificando] = useState(true);
  const [mensaje, setMensaje] = useState(null);
  const { precios: detallePrecios, enVivo, actualizado, recargar } = usePrecios();

  useEffect(() => {
    let activo = true;
    api.obtenerSesion().then((cuenta) => {
      if (!activo) return;
      setUsuario(cuenta);
      setVerificando(false);
    });
    return () => {
      activo = false;
    };
  }, []);

  // Mapa simple { BTC: 97250, ... }; useMemo evita recalcularlo en cada renderizado.
  const precios = useMemo(
    () => Object.fromEntries(Object.entries(detallePrecios).map(([s, d]) => [s, d.precio])),
    [detallePrecios],
  );

  const iniciarSesion = async (correo, contrasena) => {
    setUsuario(await api.iniciarSesion(correo, contrasena));
  };

  const cerrarSesion = () => {
    api.cerrarSesion();
    setUsuario(null);
  };

  /** Vuelve a leer el usuario desde la API; si el token venció, cierra la sesión. */
  const refrescarUsuario = async () => {
    try {
      setUsuario(await api.cargarUsuario());
    } catch (error) {
      if (error.estado === 401) setUsuario(null);
      throw error;
    }
  };

  /**
   * Registra una compra o venta (RF05). Primero valida en el navegador para responder rápido;
   * la API vuelve a validar con el precio y el saldo reales. Devuelve un mensaje de error o null.
   */
  const registrarOperacion = async ({ tipo, simbolo, cantidad }) => {
    const problema = validarOperacion({
      tipo,
      cantidad,
      precio: precios[simbolo],
      saldo: usuario.saldo,
      tenencia: usuario.posiciones[simbolo] || 0,
    });
    if (problema) return problema;
    try {
      const { operacion } = await api.registrarOperacion({ tipo, simbolo, cantidad });
      await Promise.all([refrescarUsuario(), recargar()]);
      setMensaje(
        `${operacion.tipo === "COMPRA" ? "Compra" : "Venta"} de ${formatoCantidad(operacion.cantidad)} ${simbolo} registrada con éxito.`,
      );
      return null;
    } catch (error) {
      return error.message;
    }
  };

  /** Marca una lección como leída en la API (RF08). */
  const marcarLeida = async (idTexto) => {
    const idApi = usuario.relacionLecciones[idTexto];
    if (!idApi || usuario.leidas.includes(idTexto)) return;
    // Actualización optimista: se marca de inmediato y se confirma con la API.
    setUsuario((u) => ({ ...u, leidas: [...u.leidas, idTexto] }));
    try {
      await api.marcarLeccionLeida(idApi);
    } catch {
      setUsuario((u) => ({ ...u, leidas: u.leidas.filter((id) => id !== idTexto) }));
    }
  };

  const valorPortafolio = usuario ? valorPosiciones(usuario.posiciones, precios) : 0;

  const valor = {
    usuario,
    verificando,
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
