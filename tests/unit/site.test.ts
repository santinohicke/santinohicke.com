import { describe, expect, it } from "vitest";
import { absoluteUrl } from "../../src/lib/site";

describe("absoluteUrl", () => {
  it("une el sitio y la ruta sin duplicar barras", () => {
    expect(absoluteUrl("https://santinohicke.com", "/proyectos/icarus")).toBe(
      "https://santinohicke.com/proyectos/icarus",
    );
    expect(absoluteUrl("https://santinohicke.com/", "en/")).toBe("https://santinohicke.com/en/");
  });
});
