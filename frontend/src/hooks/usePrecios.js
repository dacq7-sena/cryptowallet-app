import { useEffect, useState } from "react";
import { obtenerPrecios, preciosDeReferencia } from "../servicios/api.js";

/**
 * Hook propio (RF03): consulta los precios al montar y luego cada `intervaloMs`.
 * Devuelve los precios, si vienen en vivo y la hora de la última actualización.
 */
export function usePrecios(intervaloMs = 60000) {
  const [estado, setEstado] = useState({
    precios: preciosDeReferencia(),
    enVivo: false,
    cargando: true,
    actualizado: null,
  });

  useEffect(() => {
    // "activo" evita actualizar el estado si el componente ya se desmontó.
    let activo = true;
    const cargar = async () => {
      const { precios, enVivo } = await obtenerPrecios();
      if (activo) setEstado({ precios, enVivo, cargando: false, actualizado: new Date() });
    };
    cargar();
    const intervalo = setInterval(cargar, intervaloMs);
    return () => {
      // Limpieza: al desmontar se detiene la consulta periódica.
      activo = false;
      clearInterval(intervalo);
    };
  }, [intervaloMs]);

  return estado;
}
