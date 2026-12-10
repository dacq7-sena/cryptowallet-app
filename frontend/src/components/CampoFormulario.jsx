/**
 * Campo de formulario accesible: etiqueta, control y mensaje de ayuda o de error.
 * Conecta el mensaje con el campo (aria-describedby) para que los lectores de pantalla
 * lo anuncien, y marca el campo como inválido (aria-invalid) cuando hay error.
 */
export function CampoFormulario({ id, etiqueta, error, ayuda, className = "", ...propsDelInput }) {
  const idMensaje = `${id}-mensaje`;
  return (
    <div className={`campo ${className}`}>
      <label className="campo__etiqueta" htmlFor={id}>
        {etiqueta}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error || ayuda ? idMensaje : undefined}
        {...propsDelInput}
      />
      {(error || ayuda) && (
        <span id={idMensaje} className={error ? "campo__error" : "campo__ayuda"}>
          {error || ayuda}
        </span>
      )}
    </div>
  );
}
