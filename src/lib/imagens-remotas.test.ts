import { describe, expect, it } from "vitest";
import { padroesDeFotos } from "./imagens-remotas";

describe("padroesDeFotos", () => {
  it("libera só a pasta pública de fotos do Supabase do projeto", () => {
    expect(padroesDeFotos("https://abc.supabase.co")).toEqual([
      { protocol: "https", hostname: "abc.supabase.co", pathname: "/storage/v1/object/public/fotos/**" },
    ]);
  });
  it("sem Supabase (testes locais), nada é liberado", () => {
    expect(padroesDeFotos(undefined)).toEqual([]);
  });
});
