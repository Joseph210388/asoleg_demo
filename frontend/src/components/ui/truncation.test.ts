import { describe, expect, it } from "vitest";
import { isTruncated, readableText } from "./truncation";

describe("isTruncated", () => {
  it("solo cuando el contenido supera la caja", () => {
    expect(isTruncated({ scrollWidth: 201, clientWidth: 200 })).toBe(true);
    expect(isTruncated({ scrollWidth: 200, clientWidth: 200 })).toBe(false);
    expect(isTruncated({ scrollWidth: 120, clientWidth: 200 })).toBe(false);
  });
});

describe("readableText", () => {
  const from = (html: string) => {
    const element = document.createElement("div");
    element.innerHTML = html;
    return element;
  };

  it("quita el nombre de los iconos y compacta los espacios", () => {
    expect(readableText(from('<span aria-hidden="true">star</span>  Plan \n Premium'))).toBe("Plan Premium");
  });

  it("conserva lo que no está oculto y no toca el original", () => {
    const element = from('<b aria-hidden="false">Ana</b> López<i aria-hidden>x</i>');
    expect(readableText(element)).toBe("Ana López");
    expect(element.querySelector("i")).not.toBeNull();
  });
});
