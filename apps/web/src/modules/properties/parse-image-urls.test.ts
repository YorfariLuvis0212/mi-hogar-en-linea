import { describe, expect, it } from "vitest";
import { parseImageUrls } from "@mh/contracts";

describe("parseImageUrls", () => {
  it("separa URLs por línea o coma", () => {
    expect(
      parseImageUrls("https://a.test/uno.jpg\nhttps://b.test/dos.jpg,tres.jpg"),
    ).toEqual([
      "https://a.test/uno.jpg",
      "https://b.test/dos.jpg",
      "tres.jpg",
    ]);
  });

  it("conserva una data URL completa", () => {
    const dataUrl = "data:image/webp;base64,UklGRiQAAABXRUJQVlA4IBg=";
    expect(parseImageUrls(`${dataUrl}\nhttps://a.test/foto.jpg`)).toEqual([
      dataUrl,
      "https://a.test/foto.jpg",
    ]);
  });

  it("descarta líneas vacías y limita a 20 elementos", () => {
    const urls = Array.from({ length: 25 }, (_, index) => `foto-${index}.jpg`);
    expect(parseImageUrls(`\n${urls.join("\n")}\n`)).toHaveLength(20);
  });
});
