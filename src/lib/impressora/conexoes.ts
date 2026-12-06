import { emPedacos } from "@/domain/escpos";
import type { Conexao } from "./config";
import { apis, type CaracteristicaBle, type DispositivoBle, type DispositivoUsb, type PortaSerial } from "./web-api";

/** Impressora conectada: recebe os bytes ESC/POS. */
export interface Impressora { nome: string; enviar(bytes: Uint8Array): Promise<void> }
type Direta = Exclude<Conexao, "navegador">;

/** Serviços BLE das impressoras portáteis mais comuns (genéricas chinesas, Knup, Leopardo, MPT-II, Elgin). */
const SERVICOS_BLE = ["000018f0-0000-1000-8000-00805f9b34fb", "e7810a71-73ae-499d-8c15-faa9aef0c3f2",
  "49535343-fe7d-4ae5-8fa9-9fafd205e455", "0000ff00-0000-1000-8000-00805f9b34fb", "0000fee7-0000-1000-8000-00805f9b34fb"];

/** Quais formas de conexão direta este navegador aceita (Chrome/Edge no computador e Chrome no Android). */
export function conexoesDisponiveis(): Direta[] {
  if (typeof navigator === "undefined") return [];
  const n = apis();
  return (["serial", "usb", "bluetooth"] as const).filter((c) => Boolean(n[c]));
}

async function abrirSerial(porta: PortaSerial): Promise<Impressora> {
  if (!porta.writable) await porta.open({ baudRate: 9600 });
  return {
    nome: "Impressora serial/USB",
    async enviar(bytes) {
      const escritor = porta.writable!.getWriter();
      try { await escritor.write(bytes); } finally { escritor.releaseLock(); }
    },
  };
}

/** Acha a interface com saída "bulk" (a de impressão) no dispositivo USB. */
export function saidaUsb(d: Pick<DispositivoUsb, "configuration">) {
  for (const i of d.configuration?.interfaces ?? []) {
    const ep = i.alternate.endpoints.find((e) => e.direction === "out" && e.type === "bulk");
    if (ep) return { interfaceNumber: i.interfaceNumber, claimed: i.claimed, endpoint: ep.endpointNumber };
  }
  return null;
}

async function abrirUsb(d: DispositivoUsb): Promise<Impressora> {
  if (!d.opened) await d.open();
  if (!d.configuration) await d.selectConfiguration(1);
  const saida = saidaUsb(d);
  if (!saida) throw new Error("Este aparelho USB não parece uma impressora.");
  if (!saida.claimed) await d.claimInterface(saida.interfaceNumber);
  return { nome: d.productName || "Impressora USB", enviar: async (bytes) => void (await d.transferOut(saida.endpoint, bytes)) };
}

async function caracteristicaDeEscrita(d: DispositivoBle): Promise<CaracteristicaBle> {
  const servidor = await d.gatt!.connect();
  for (const servico of await servidor.getPrimaryServices()) {
    const c = (await servico.getCharacteristics()).find((x) => x.properties.writeWithoutResponse || x.properties.write);
    if (c) return c;
  }
  throw new Error("Não achei como mandar dados para esta impressora Bluetooth.");
}

async function abrirBluetooth(d: DispositivoBle): Promise<Impressora> {
  const c = await caracteristicaDeEscrita(d);
  return {
    nome: d.name || "Impressora Bluetooth",
    async enviar(bytes) {
      for (const p of emPedacos(bytes, 100)) { // BLE aceita pouco por vez
        await (c.properties.writeWithoutResponse && c.writeValueWithoutResponse ? c.writeValueWithoutResponse(p) : c.writeValue(p));
      }
    },
  };
}

/** Já autorizada antes neste aparelho: reconecta sem perguntar nada. */
async function jaAutorizada(conexao: Direta): Promise<Impressora | null> {
  const n = apis();
  if (conexao === "serial") { const [p] = (await n.serial?.getPorts()) ?? []; return p ? abrirSerial(p) : null; }
  if (conexao === "usb") { const [d] = (await n.usb?.getDevices()) ?? []; return d ? abrirUsb(d) : null; }
  const [d] = (await n.bluetooth?.getDevices?.()) ?? [];
  return d ? abrirBluetooth(d) : null;
}

/** Abre a janela do navegador para escolher a impressora (precisa de um toque da pessoa). */
async function escolher(conexao: Direta): Promise<Impressora> {
  const n = apis();
  if (conexao === "serial") return abrirSerial(await n.serial!.requestPort());
  if (conexao === "usb") return abrirUsb(await n.usb!.requestDevice({ filters: [] }));
  return abrirBluetooth(await n.bluetooth!.requestDevice({ acceptAllDevices: true, optionalServices: SERVICOS_BLE }));
}

const abertas = new Map<Direta, Impressora>();

/** Devolve a impressora conectada. Com `escolherNova`, abre a janela de escolha do navegador. */
export async function conectar(conexao: Direta, escolherNova = false): Promise<Impressora | null> {
  if (!escolherNova && abertas.has(conexao)) return abertas.get(conexao)!;
  const impressora = escolherNova ? await escolher(conexao) : await jaAutorizada(conexao);
  if (impressora) abertas.set(conexao, impressora);
  return impressora;
}

/** Depois de um erro (cabo solto, impressora desligada), a próxima impressão reconecta do zero. */
export const esquecer = (conexao: Direta) => abertas.delete(conexao);
