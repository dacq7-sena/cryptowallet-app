import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ErrorApi, guardarToken, leerToken, mensajeDeError, peticion } from "./http.js";

/** Respuesta simulada de fetch. */
const respuesta = (estado, cuerpo) => ({
  status: estado,
  ok: estado >= 200 && estado < 300,
  json: async () => cuerpo,
});

describe("cliente HTTP de la API", () => {
  beforeEach(() => {
    sessionStorage.clear();
    globalThis.fetch = vi.fn();
  });
  afterEach(() => vi.restoreAllMocks());

  it("usa la URL base /api/v1 y envía el token en Authorization", async () => {
    guardarToken("abc123");
    fetch.mockResolvedValue(respuesta(200, { estado: "ok" }));
    const datos = await peticion("/salud");
    expect(datos).toEqual({ estado: "ok" });
    const [url, opciones] = fetch.mock.calls[0];
    expect(url).toBe("/api/v1/salud");
    expect(opciones.headers.Authorization).toBe("Bearer abc123");
  });

  it("envía el cuerpo como JSON y no envía token si conToken es falso", async () => {
    guardarToken("abc123");
    fetch.mockResolvedValue(respuesta(201, { token: "t" }));
    await peticion("/auth/registro", { metodo: "POST", cuerpo: { nombre: "Ana" }, conToken: false });
    const [, opciones] = fetch.mock.calls[0];
    expect(opciones.method).toBe("POST");
    expect(opciones.headers["Content-Type"]).toBe("application/json");
    expect(opciones.body).toBe('{"nombre":"Ana"}');
    expect(opciones.headers.Authorization).toBeUndefined();
  });

  it("convierte el formato de error de la API en ErrorApi", async () => {
    fetch.mockResolvedValue(
      respuesta(422, {
        error: {
          codigo: "VALIDACION",
          mensaje: "Los datos enviados no son válidos.",
          detalles: { cantidad: ["Debe ser mayor que 0."] },
        },
      }),
    );
    const error = await peticion("/operaciones", { metodo: "POST", cuerpo: {} }).catch((e) => e);
    expect(error).toBeInstanceOf(ErrorApi);
    expect(error.estado).toBe(422);
    expect(error.codigo).toBe("VALIDACION");
    expect(error.message).toBe("Los datos enviados no son válidos. Debe ser mayor que 0.");
    expect(error.detalles.cantidad).toHaveLength(1);
  });

  it("descarta el token cuando la API responde 401", async () => {
    guardarToken("vencido");
    fetch.mockResolvedValue(
      respuesta(401, { error: { codigo: "NO_AUTENTICADO", mensaje: "Token vencido." } }),
    );
    await expect(peticion("/usuarios/me")).rejects.toThrow("Token vencido.");
    expect(leerToken()).toBeNull();
  });

  it("devuelve null en 204 y avisa si no hay conexión", async () => {
    fetch.mockResolvedValueOnce(respuesta(204, null));
    expect(await peticion("/usuarios/me", { metodo: "DELETE", cuerpo: {} })).toBeNull();
    fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(peticion("/salud")).rejects.toMatchObject({ codigo: "SIN_CONEXION", estado: 0 });
  });

  it("arma un mensaje genérico si la respuesta no trae el formato de error", () => {
    expect(mensajeDeError(null, 500)).toBe("El servidor respondió con un error (500).");
  });
});
