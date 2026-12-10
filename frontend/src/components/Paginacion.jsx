/** Controles de paginación: Anterior, página actual y Siguiente. */
export function Paginacion({ pagina, totalPaginas, onCambiar }) {
  return (
    <nav className="paginacion" aria-label="Paginación">
      <button
        type="button"
        className="boton boton--chico boton--secundario"
        disabled={pagina === 1}
        onClick={() => onCambiar(pagina - 1)}
      >
        Anterior
      </button>
      <span aria-current="page">
        Página {pagina} de {totalPaginas}
      </span>
      <button
        type="button"
        className="boton boton--chico boton--secundario"
        disabled={pagina === totalPaginas}
        onClick={() => onCambiar(pagina + 1)}
      >
        Siguiente
      </button>
    </nav>
  );
}
