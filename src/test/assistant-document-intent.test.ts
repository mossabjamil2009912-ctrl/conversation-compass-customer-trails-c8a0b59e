import { describe, expect, it } from "vitest";
import { assistantDocumentIntent } from "@/lib/assistant-document-intent";
import { brandOf, parseCatalogRequest, pickCatalog } from "@/lib/catalog-pick";
import { documentWaitSeconds } from "@/lib/customer-documents";

describe("assistant document follow-ups", () => {
  it.each(["مخططها", "هات مخطط المنظومة", "مخطط SLD"])("routes %s to only the SLD", (text) => {
    expect(assistantDocumentIntent(text)).toBe("sld");
  });
  it.each(["دراسة الأداء السنوي", "ارسل دراسة الانتاج", "PVsyst"])("routes %s to annual performance", (text) => {
    expect(assistantDocumentIntent(text)).toBe("pvsyst");
  });
  it("keeps feasibility distinct", () => expect(assistantDocumentIntent("دراسة الجدوى الاقتصادية")).toBe("feas"));
  it("clarifies an ambiguous study rather than merging all files", () => expect(assistantDocumentIntent("ارسل دراستها")).toBe("study-choice"));
  it.each(["ما هو مخطط SLD؟", "كيف تقرأ دراسة الأداء؟", "كتالوج بايلنتك16"])("does not hijack the question %s", (text) => expect(assistantDocumentIntent(text)).toBeNull());
  it("opens the quote and catalogs without changing their zero-delay delivery", () => {
    expect(assistantDocumentIntent("عرض السعر")).toBe("quote");
    expect(assistantDocumentIntent("كتالوجات المنتجات")).toBe("catalogs");
    expect(documentWaitSeconds("quote")).toBe(0);
    expect(documentWaitSeconds("catalogs")).toBe(0);
  });
  it.each(["sld", "pvsyst", "feas"] as const)("preserves five minutes for %s", (kind) => expect(documentWaitSeconds(kind)).toBe(300));
});

describe("typo tolerant catalog requests", () => {
  it.each(["كتالوج بايلنتك16", "كتالوج بيلنتك١٦", "كتالوج بايلونتط 16", "كتالوج pylontexh16"])("recognizes %s", (text) => {
    expect(parseCatalogRequest(text)).toEqual({ brand: "pylontech", kw: 16 });
  });
  it("selects only the requested battery, not another capacity", () => {
    const cats = [{ id: "16", title: "FIDUS FB-L-16", keywords: "Pylontech", doc_type: "datasheet" }, { id: "5", title: "Pylontech US5000", keywords: "5 kWh", doc_type: "datasheet" }];
    const req = parseCatalogRequest("كتالوج بايلنتك16")!;
    const match = pickCatalog(cats, req.brand, req.kw);
    expect(match.kind === "one" && match.cat.id).toBe("16");
    expect(pickCatalog(cats, req.brand, 125).kind).toBe("none");
  });
  it("does not guess an unrelated unknown brand", () => expect(brandOf("كتالوج المجهولة16")).toBeNull());
});