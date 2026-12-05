import { describe, expect, it } from "vitest";
import { isTabActive } from "./tabs";

describe("isTabActive", () => {
  it("Hoy solo en la raíz", () => {
    expect(isTabActive("/", "/")).toBe(true);
    expect(isTabActive("/", "/perfil")).toBe(false);
  });
  it("los módulos de práctica activan Practicar", () => {
    expect(isTabActive("/practicar", "/conversacion")).toBe(true);
    expect(isTabActive("/practicar", "/practicar")).toBe(true);
    expect(isTabActive("/practicar", "/vocabulario")).toBe(false);
    expect(isTabActive("/practicar", "/")).toBe(false);
  });
  it("Tarjetas, Progreso y Perfil por prefijo", () => {
    expect(isTabActive("/vocabulario", "/vocabulario/repaso")).toBe(true);
    expect(isTabActive("/perfil", "/perfil")).toBe(true);
    expect(isTabActive("/progreso", "/perfil")).toBe(false);
  });
});
