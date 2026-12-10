import { useEffect, useRef } from "react";

/**
 * Ventana modal de confirmación basada en el elemento nativo <dialog>, que ya maneja el
 * foco y la tecla Escape. Se abre o se cierra según la prop `abierto` (RF05). Mientras
 * `ocupado` es verdadero (la petición a la API está en curso) los botones se desactivan.
 */
export function DialogoConfirmacion({
  abierto,
  titulo,
  onConfirmar,
  onCancelar,
  textoConfirmar = "Confirmar",
  ocupado = false,
  children,
}) {
  const dialogo = useRef(null);

  // Sincroniza la prop `abierto` con los métodos showModal() y close() del DOM.
  useEffect(() => {
    const elemento = dialogo.current;
    if (!elemento) return;
    if (abierto && !elemento.open) elemento.showModal();
    if (!abierto && elemento.open) elemento.close();
  }, [abierto]);

  return (
    <dialog ref={dialogo} className="dialogo" aria-labelledby="dialogo-titulo" onClose={onCancelar}>
      <h2 id="dialogo-titulo">{titulo}</h2>
      {children}
      <div className="dos-columnas">
        <button type="button" className="boton boton--secundario" onClick={onCancelar} disabled={ocupado}>
          Volver
        </button>
        <button
          type="button"
          className="boton boton--primario"
          onClick={onConfirmar}
          disabled={ocupado}
          autoFocus
        >
          {ocupado ? "Guardando..." : textoConfirmar}
        </button>
      </div>
    </dialog>
  );
}
