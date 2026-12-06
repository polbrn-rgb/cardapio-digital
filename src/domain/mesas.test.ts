import { describe, expect, it } from "vitest";
import { urlDaMesa } from "./mesas";

describe("urlDaMesa", () => {
  it("monta o endereço que vai no QR Code", () => {
    expect(urlDaMesa("https://cardapio.app", "demo", 7)).toBe("https://cardapio.app/r/demo/mesa/7");
    expect(urlDaMesa("https://cardapio.app/", "demo", 12)).toBe("https://cardapio.app/r/demo/mesa/12");
  });
});
