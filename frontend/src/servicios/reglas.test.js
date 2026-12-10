import { describe, expect, it } from "vitest";
import {
  aplicarOperacion,
  leerCantidad,
  validarOperacion,
  validarRegistro,
  valorPosiciones,
} from "./reglas.js";

const usuario = { saldo: 1000, posiciones: { BTC: 0.01 }, operaciones: [] };

describe("leerCantidad", () => {
  it("acepta coma o punto decimal", () => {
    expect(leerCantidad("0,005")).toBe(0.005);
    expect(leerCantidad("0.005")).toBe(0.005);
  });
  it("rechaza texto, negativos y notación científica", () => {
    expect(leerCantidad("abc")).toBeNaN();
    expect(leerCantidad("-1")).toBeNaN();
    expect(leerCantidad("1e3")).toBeNaN();
  });
});

describe("validarOperacion", () => {
  const base = { tipo: "COMPRA", precio: 100, saldo: 1000, tenencia: 2 };
  it("acepta una compra dentro del saldo", () => {
    expect(validarOperacion({ ...base, cantidad: 5 })).toBeNull();
  });
  it("rechaza cantidades no positivas", () => {
    expect(validarOperacion({ ...base, cantidad: 0 })).toMatch(/mayor que cero/);
  });
  it("rechaza más de 8 decimales", () => {
    expect(validarOperacion({ ...base, cantidad: 0.123456789 })).toMatch(/8 decimales/);
  });
  it("rechaza una compra mayor que el saldo", () => {
    expect(validarOperacion({ ...base, cantidad: 11 })).toMatch(/saldo/);
  });
  it("rechaza vender más de lo que se tiene", () => {
    expect(validarOperacion({ ...base, tipo: "VENTA", cantidad: 3 })).toMatch(/No tienes/);
  });
});

describe("aplicarOperacion", () => {
  it("una compra descuenta el saldo y suma la posición sin mutar el original", () => {
    const nuevo = aplicarOperacion(usuario, {
      tipo: "COMPRA",
      simbolo: "BTC",
      cantidad: 0.005,
      precio: 100000,
      fecha: "2026-12-10",
    });
    expect(nuevo.saldo).toBe(500);
    expect(nuevo.posiciones.BTC).toBe(0.015);
    expect(nuevo.operaciones).toHaveLength(1);
    expect(usuario.saldo).toBe(1000); // el objeto anterior no cambia
  });
  it("vender todo elimina la posición", () => {
    const nuevo = aplicarOperacion(usuario, {
      tipo: "VENTA",
      simbolo: "BTC",
      cantidad: 0.01,
      precio: 100000,
      fecha: "2026-12-10",
    });
    expect(nuevo.saldo).toBe(2000);
    expect(nuevo.posiciones.BTC).toBeUndefined();
  });
});

describe("validarRegistro", () => {
  const valido = {
    nombre: "María José Ñáñez",
    correo: "maria@correo.com",
    contrasena: "Clave2026",
    confirmar: "Clave2026",
    acepta: true,
  };
  it("acepta datos válidos con tildes y ñ", () => {
    expect(validarRegistro(valido)).toEqual({});
  });
  it("detecta cada error", () => {
    const errores = validarRegistro({
      nombre: "Diego123",
      correo: "diego@correo",
      contrasena: "clave",
      confirmar: "otra",
      acepta: false,
    });
    expect(Object.keys(errores).sort()).toEqual(["acepta", "confirmar", "contrasena", "correo", "nombre"]);
  });
});

describe("valorPosiciones", () => {
  it("multiplica cada cantidad por su precio", () => {
    expect(valorPosiciones({ BTC: 0.02, ETH: 0.4 }, { BTC: 97250, ETH: 3610.5 })).toBe(3389.2);
  });
});
