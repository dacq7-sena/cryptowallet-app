import { useCallback, useEffect, useState } from "react";
import { obtenerPrecios } from "../servicios/api.js";
import { CRIPTOMONEDAS } from "../data/datos.js";

/** Precios de referencia mientras llega la primera respuesta de la API. */
const REFERENCIA = Object.fromEntries(
  CRIPTOMONEDAS.map((c) => [c.simbolo, { precio: c.precio, variacion24h: c.variacion24h }]),
);

/**
 * Hook propio (RF03): consulta los precios en la API al montar y luego cada `intervaloMs`.
 * Los precios son los mismos con los que el back-end registra las operaciones, así lo que el
 * usuario ve coincide con lo que paga. Devuelve también `recargar` para pedirlos a demanda.
 */
export function usePrecios(intervaloMs = 60000) {
  const [estado, setEstado] = useState({
    precios: REFERENCIA,
    enVivo: false,
    cargando: true,
    actualizado: null,
  });

  const cargar = useCallback(async () => {
    try {
      const precios = await obtenerPrecios();
      setEstado({ precios, enVivo: true, cargando: false, actualizado: new Date() });
    } catch {
      // Sin conexión con la API: se conservan los últimos precios conocidos.
      setEstado((previo) => ({ ...previo, enVivo: false, cargando: false }));
    }
  }, []);

  useEffect(() => {
    // "activo" evita actualizar el estado si el componente ya se desmontó.
    let activo = true;
    const consultar = () => activo && cargar();
    consultar();
    const intervalo = setInterval(consultar, intervaloMs);
    return () => {
      // Limpieza: al desmontar se detiene la consulta periódica.
      activo = false;
      clearInterval(intervalo);
    };
  }, [cargar, intervaloMs]);

  return { ...estado, recargar: cargar };
}
