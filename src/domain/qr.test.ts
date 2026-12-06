import QRCode from "qrcode";
import { describe, expect, it } from "vitest";
import { CARTAO_MM, coresDoCartao, LOGO_NO_QR, opcoesQr, QR_MM } from "./qr";

describe("formato do cartão", () => {
  it("é um A6 (10,5 × 14,8 cm) e o QR cabe com folga", () => {
    expect(CARTAO_MM).toEqual({ largura: 105, altura: 148 });
    expect(QR_MM).toBeLessThanOrEqual(CARTAO_MM.largura - 30);
  });
  it("a logo cobre pouco do QR: bem abaixo do que o nível H recupera (30%)", () => {
    expect(LOGO_NO_QR ** 2).toBeLessThan(0.1);
  });
});

describe("opcoesQr", () => {
  it("com logo usa correção de erro alta (H); sem logo, média (M)", () => {
    expect(opcoesQr(true).errorCorrectionLevel).toBe("H");
    expect(opcoesQr(false).errorCorrectionLevel).toBe("M");
  });
  it("o nível H gera um desenho mais denso que o M para o mesmo endereço", async () => {
    const url = "https://exemplo.com/r/meu-restaurante/mesa/12";
    const [h, m] = await Promise.all([QRCode.toString(url, opcoesQr(true)), QRCode.toString(url, opcoesQr(false))]);
    expect(h.length).toBeGreaterThan(m.length);
  });
});

describe("coresDoCartao", () => {
  it("usa a cor da marca, com texto escuro sobre cor clara e branco sobre cor escura", () => {
    expect(coresDoCartao("#F5C518")).toEqual({ destaque: "#F5C518", sobreDestaque: "#141414" });
    expect(coresDoCartao("#7A1F0E")).toEqual({ destaque: "#7A1F0E", sobreDestaque: "#FFFFFF" });
  });
  it("sem cor ou com cor inválida, cai no grafite", () => {
    expect(coresDoCartao()).toEqual({ destaque: "#1A1A1A", sobreDestaque: "#FFFFFF" });
    expect(coresDoCartao("vermelho")).toEqual({ destaque: "#1A1A1A", sobreDestaque: "#FFFFFF" });
  });
});
