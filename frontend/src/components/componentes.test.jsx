import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Alerta } from "./Alerta.jsx";
import { CampoFormulario } from "./CampoFormulario.jsx";
import { Paginacion } from "./Paginacion.jsx";

afterEach(cleanup);

describe("CampoFormulario", () => {
  it("conecta la etiqueta y marca el error para lectores de pantalla", () => {
    render(
      <CampoFormulario
        id="correo"
        etiqueta="Correo"
        error="Escribe un correo válido."
        value=""
        onChange={() => {}}
      />,
    );
    const campo = screen.getByLabelText("Correo");
    expect(campo.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Escribe un correo válido.").id).toBe(campo.getAttribute("aria-describedby"));
  });
});

describe("Alerta", () => {
  it("los errores usan role=alert", () => {
    render(<Alerta tipo="error">Saldo insuficiente</Alerta>);
    expect(screen.getByRole("alert").textContent).toContain("Saldo insuficiente");
  });
});

describe("Paginacion", () => {
  it("desactiva Anterior en la primera página y avisa el cambio", () => {
    const onCambiar = vi.fn();
    render(<Paginacion pagina={1} totalPaginas={3} onCambiar={onCambiar} />);
    expect(screen.getByText("Anterior").disabled).toBe(true);
    fireEvent.click(screen.getByText("Siguiente"));
    expect(onCambiar).toHaveBeenCalledWith(2);
  });
});
