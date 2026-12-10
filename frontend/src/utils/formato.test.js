import { describe, expect, it } from "vitest";
import { claseVariacion, formatoDinero, formatoVariacion } from "./formato.js";

describe("formato colombiano", () => {
  it("dinero con punto de miles y coma decimal", () => {
    expect(formatoDinero(97250)).toBe("$ 97.250,00");
    expect(formatoDinero(0.98)).toBe("$ 0,98");
  });
  it("variación con signo", () => {
    expect(formatoVariacion(1.8)).toBe("+1,8 %");
    expect(formatoVariacion(-2.3)).toBe("−2,3 %");
  });
  it("clase de color según el signo", () => {
    expect(claseVariacion(1)).toBe("sube");
    expect(claseVariacion(-1)).toBe("baja");
    expect(claseVariacion(0)).toBe("");
  });
});
