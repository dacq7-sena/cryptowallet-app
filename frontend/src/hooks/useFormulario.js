import { useState } from "react";

/**
 * Hook propio para formularios controlados: guarda los valores, los errores por campo y
 * el estado de envío, y evita repetir esta lógica en Registro, Login y Simular.
 *
 * @param {object} valoresIniciales valores de cada campo.
 * @param {(valores: object) => object} validar devuelve { campo: mensaje } con los errores.
 */
export function useFormulario(valoresIniciales, validar = () => ({})) {
  const [valores, setValores] = useState(valoresIniciales);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);

  /** Devuelve el manejador onChange de un campo; sirve para inputs de texto y casillas. */
  const cambiar = (campo) => (evento) => {
    const { type, checked, value } = evento.target;
    setValores((anteriores) => ({ ...anteriores, [campo]: type === "checkbox" ? checked : value }));
  };

  /**
   * Devuelve el manejador onSubmit: evita la recarga de la página, valida y, si no hay
   * errores, ejecuta `accion` con los valores.
   */
  const enviar = (accion) => async (evento) => {
    evento.preventDefault();
    const nuevosErrores = validar(valores);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;
    setEnviando(true);
    try {
      await accion(valores);
    } finally {
      setEnviando(false);
    }
  };

  return { valores, errores, enviando, cambiar, enviar };
}
