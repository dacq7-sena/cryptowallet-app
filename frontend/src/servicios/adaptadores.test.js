import { describe, expect, it } from "vitest";
import { armarUsuario, mapearOperacion, mapearPrecios, relacionarLecciones } from "./adaptadores.js";

const CONTENIDOS = [
  { id: 1, titulo: "¿Qué es una criptomoneda?", categoria: "BASICO", consultado: true },
  { id: 2, titulo: "Cómo funciona la blockchain", categoria: "BASICO", consultado: false },
  { id: 3, titulo: "Wallets y seguridad", categoria: "INTERMEDIO", consultado: true },
];

describe("adaptadores de respuestas de la API", () => {
  it("mapea los precios por símbolo con la variación de referencia", () => {
    const precios = mapearPrecios([
      { simbolo: "BTC", nombre: "Bitcoin", precio_usd: 98000 },
      { simbolo: "XYZ", nombre: "Otra", precio_usd: 2 },
    ]);
    expect(precios.BTC).toEqual({ precio: 98000, variacion24h: 1.8 });
    expect(precios.XYZ.variacion24h).toBe(0);
  });

  it("mapea una operación al formato del historial", () => {
    const op = mapearOperacion({
      id: 7,
      tipo: "COMPRA",
      simbolo: "ETH",
      cantidad: 0.5,
      precio_unitario_usd: 3600,
      total_usd: 1800,
      fecha: "2026-12-10T09:00:00",
    });
    expect(op).toEqual({
      id: 7,
      fecha: "2026-12-10T09:00:00",
      tipo: "COMPRA",
      simbolo: "ETH",
      cantidad: 0.5,
      precio: 3600,
      total: 1800,
    });
  });

  it("relaciona las lecciones por título aunque cambien tildes y signos", () => {
    expect(relacionarLecciones(CONTENIDOS)).toEqual({
      "que-es-una-criptomoneda": 1,
      "como-funciona-la-blockchain": 2,
      "wallets-y-seguridad": 3,
    });
  });

  it("arma el usuario de la interfaz con perfil, portafolio, operaciones y lecturas", () => {
    const usuario = armarUsuario(
      { id: 1, nombre: "Laura Gómez", correo: "laura.gomez@correo.com", saldo_educativo: 6697 },
      {
        saldo_disponible_usd: 6697,
        posiciones: [
          { simbolo: "BTC", cantidad: 0.02 },
          { simbolo: "ETH", cantidad: 0.4 },
        ],
      },
      [
        {
          id: 5,
          tipo: "VENTA",
          simbolo: "ETH",
          cantidad: 0.1,
          precio_unitario_usd: 3650,
          total_usd: 365,
          fecha: "2026-11-20T10:05:00",
        },
      ],
      CONTENIDOS,
    );
    expect(usuario.nombre).toBe("Laura Gómez");
    expect(usuario.saldo).toBe(6697);
    expect(usuario.posiciones).toEqual({ BTC: 0.02, ETH: 0.4 });
    expect(usuario.operaciones[0].precio).toBe(3650);
    expect(usuario.leidas).toEqual(["que-es-una-criptomoneda", "wallets-y-seguridad"]);
    expect(usuario.relacionLecciones["como-funciona-la-blockchain"]).toBe(2);
  });
});
