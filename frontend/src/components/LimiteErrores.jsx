import { Component } from "react";

/**
 * Límite de errores: si un componente hijo falla al renderizar, muestra un mensaje en
 * lugar de dejar la pantalla en blanco. Es el único componente de clase del proyecto,
 * porque React solo permite crear límites de error con clases.
 */
export class LimiteErrores extends Component {
  state = { hayError: false };

  // Se ejecuta cuando un hijo lanza un error: cambia el estado para mostrar el respaldo.
  static getDerivedStateFromError() {
    return { hayError: true };
  }

  // Registra el error en la consola para poder depurarlo.
  componentDidCatch(error, informacion) {
    console.error("Error en la interfaz:", error, informacion.componentStack);
  }

  render() {
    if (this.state.hayError) {
      return (
        <div className="centro">
          <div className="tarjeta formulario">
            <h1>Algo salió mal</h1>
            <p className="texto-suave">Ocurrió un error inesperado en esta pantalla.</p>
            <button type="button" className="boton boton--primario" onClick={() => window.location.reload()}>
              Recargar la página
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
