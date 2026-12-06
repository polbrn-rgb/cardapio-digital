import { afterEach, describe, expect, it, vi } from "vitest";
import { CONFIG_PADRAO } from "./config";
import { conexoesDisponiveis, esquecer, saidaUsb } from "./conexoes";
import { abrirGaveta, imprimir } from "./index";

afterEach(() => {
  vi.unstubAllGlobals();
  (["serial", "usb", "bluetooth"] as const).forEach(esquecer);
});

const portaSerial = (escritos: Uint8Array[]) => ({
  writable: { getWriter: () => ({ write: async (b: Uint8Array) => void escritos.push(b), releaseLock: () => {} }) },
  open: vi.fn(), getInfo: () => ({}), readable: null,
});

describe("conexões", () => {
  it("só oferece o que o navegador tem", () => {
    vi.stubGlobal("navigator", { serial: {}, usb: undefined });
    expect(conexoesDisponiveis()).toEqual(["serial"]);
  });

  it("acha a saída de impressão do USB", () => {
    const d = { configuration: { interfaces: [
      { interfaceNumber: 0, claimed: false, alternate: { interfaceClass: 3, endpoints: [{ endpointNumber: 1, direction: "in" as const, type: "interrupt" }] } },
      { interfaceNumber: 1, claimed: false, alternate: { interfaceClass: 7, endpoints: [{ endpointNumber: 2, direction: "out" as const, type: "bulk" }] } },
    ] } };
    expect(saidaUsb(d)).toEqual({ interfaceNumber: 1, claimed: false, endpoint: 2 });
    expect(saidaUsb({ configuration: null })).toBeNull();
  });
});

describe("imprimir direto (ESC/POS)", () => {
  it("manda os bytes para a porta serial já autorizada", async () => {
    const escritos: Uint8Array[] = [];
    vi.stubGlobal("navigator", { serial: { getPorts: async () => [portaSerial(escritos)] } });
    const config = { ...CONFIG_PADRAO, conexao: "serial" as const, largura: 58 as const };
    expect(await imprimir([{ tipo: "texto", texto: "Oi" }], config)).toBeNull();
    expect([...escritos[0].slice(0, 5)]).toEqual([0x1b, 0x40, 0x4f, 0x69, 0x0a]);
  });

  it("sem impressora autorizada, pede para conectar", async () => {
    vi.stubGlobal("navigator", { usb: { getDevices: async () => [] } });
    expect(await imprimir([], { ...CONFIG_PADRAO, conexao: "usb" })).toMatch(/Conectar/);
  });
});

describe("abrirGaveta", () => {
  it("manda só o pulso da gaveta, e nada pela janela do navegador ou com a gaveta desligada", async () => {
    const escritos: Uint8Array[] = [];
    vi.stubGlobal("navigator", { serial: { getPorts: async () => [portaSerial(escritos)] } });
    await abrirGaveta({ ...CONFIG_PADRAO, conexao: "serial", gaveta: false });
    await abrirGaveta({ ...CONFIG_PADRAO, gaveta: true });
    expect(escritos).toHaveLength(0);
    await abrirGaveta({ ...CONFIG_PADRAO, conexao: "serial", gaveta: true });
    expect([...escritos[0]]).toEqual([0x1b, 0x40, 0x1b, 0x70, 0, 0x19, 0xfa]);
  });
});
