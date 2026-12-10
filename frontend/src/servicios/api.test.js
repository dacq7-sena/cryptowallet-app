import { beforeEach, describe, expect, it, vi } from "vitest";
import { cerrarSesion, iniciarSesion, obtenerOperaciones, obtenerSesion } from "./api.js";
import { leerToken } from "./http.js";

const ok = (cuerpo) => ({ status: 200, ok: true, json: async () => cuerpo });

/** Simula la API: responde según la ruta pedida. */
function apiSimulada(rutas) {
  return vi.fn(async (url) => {
    const ruta = url.replace("/api/v1", "");
    const clave = Object.keys(rutas).find((r) => ruta.startsWith(r));
    if (!clave) throw new Error(`Ruta no simulada: ${ruta}`);
    return ok(typeof rutas[clave] === "function" ? rutas[clave](ruta) : rutas[clave]);
  });
}

const RUTAS_USUARIO = {
  "/auth/login": { token: "tok-1", tipo_token: "Bearer", expira_en_segundos: 28800 },
  "/usuarios/me": { usuario: { id: 1, nombre: "Laura Gómez", correo: "laura.gomez@correo.com" } },
  "/portafolio": { saldo_disponible_usd: 6697, posiciones: [{ simbolo: "BTC", cantidad: 0.02 }] },
  "/operaciones": { total: 0, pagina: 1, total_paginas: 1, operaciones: [] },
  "/contenidos": { contenidos: [] },
};

describe("servicios de la API", () => {
  beforeEach(() => sessionStorage.clear());

  it("inicia sesión, guarda el token y carga el usuario completo", async () => {
    globalThis.fetch = apiSimulada(RUTAS_USUARIO);
    const usuario = await iniciarSesion(" laura.gomez@correo.com ", "Demo2026");
    expect(leerToken()).toBe("tok-1");
    expect(usuario.nombre).toBe("Laura Gómez");
    expect(usuario.saldo).toBe(6697);
    expect(usuario.posiciones).toEqual({ BTC: 0.02 });
    const login = fetch.mock.calls.find(([url]) => url.endsWith("/auth/login"));
    expect(JSON.parse(login[1].body)).toEqual({ correo: "laura.gomez@correo.com", contrasena: "Demo2026" });
  });

  it("recorre todas las páginas del historial", async () => {
    globalThis.fetch = apiSimulada({
      "/operaciones": (ruta) => {
        const pagina = Number(new URLSearchParams(ruta.split("?")[1]).get("pagina"));
        return { total_paginas: 3, operaciones: [{ id: pagina }] };
      },
    });
    const operaciones = await obtenerOperaciones();
    expect(operaciones.map((o) => o.id)).toEqual([1, 2, 3]);
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it("sin token no consulta la API al recuperar la sesión, y cerrar sesión borra el token", async () => {
    globalThis.fetch = vi.fn();
    expect(await obtenerSesion()).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
    sessionStorage.setItem("cryptowallet_token", "x");
    cerrarSesion();
    expect(leerToken()).toBeNull();
  });
});
