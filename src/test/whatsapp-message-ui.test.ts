import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { botQuoteTurn, quoteWhatsApp } from "@/lib/customer-quote-bot";
import type { QuoteResult, QuoteStep } from "@/lib/customer-quote-engine";

const script = readFileSync("scripts/fix-whatsapp-message-ui.mjs", "utf8");
const start = script.indexOf("export function customerMessageUi");
const end = script.indexOf("export function fixWhatsappMessageUi");
const ui = new Function(script.slice(start, end).replace("export ", "") + ";return customerMessageUi;")();
const step: QuoteStep = {
  id: "extras", title: "هل تريد إضافة هذه البنود إلى عرض السعر؟", fields: [], multi: true,
  options: [
    { id: "lp", label: "بند مانعات الصواعق (اختياري)" },
    { id: "grid", label: "لوحة توزيع المولد او الشبكة(اختياري)" },
    { id: "mount", label: "بند قواعد الألواح (اختياري)" },
    { id: "continue", label: "متابعة" },
  ],
};
describe("WhatsApp image and extras menu", () => {
  it("sends a list with readable short titles and original descriptions", () => {
    const p = quoteWhatsApp(step, "967700000000", { lp: 1, grid: 1 });
    expect(p.type).toBe("interactive");
    if (!("interactive" in p)) throw new Error("Expected list payload");
    expect(p.interactive?.type).toBe("list");
    const rows = p.interactive?.action.sections?.[0]?.rows;
    expect(rows?.map(r => r.title)).toEqual(["✓ مانعات الصواعق", "✓ لوحة المولد أو الشبكة", "قواعد الألواح", "متابعة لعرض السعر", "→ رجوع"]);
    expect(rows?.[1]?.description).toBe(step.options[1]?.label);
  });
  it("keeps several choices and toggles one off before continue", async () => {
    const base = { step, state: { answers: [] }, lines: [] } as unknown as QuoteResult;
    const calls: unknown[] = [];
    const run = async (request: unknown) => { calls.push(request); return base; };
    let draft = {};
    for (const input of ["cq:extras:lp", "cq:extras:grid", "cq:extras:lp", "cq:extras:mount"]) {
      draft = (await botQuoteTurn({state:base.state, draft, input}, run)).draft;
    }
    expect(draft).toEqual({lp:0,grid:1,mount:1});
    await botQuoteTurn({state:base.state,draft,input:"cq:extras:continue"},run);
    expect(calls.at(-1)).toMatchObject({action:"answer",value:{lp:0,grid:1,mount:1}});
  });
  it("repairs an older text response and accompanies its list with the uploaded image", () => {
    const result = ui({step,draft:{mount:1}}, {type:"text",text:{body:"old"}}, "https://example.test/actes.jpg", "967700000000");
    expect(result.payload.interactive.type).toBe("list");
    expect(result.payload.interactive.action.sections[0].rows[2].title).toBe("✓ قواعد الألواح");
    expect(result.pre.image.link).toBe("https://example.test/actes.jpg");
    expect(result.payload.interactive.header).toBeUndefined();
  });
  it("uses the uploaded image on buttons and short text without changing documents", () => {
    const r = {step:{id:"result"}};
    const image = "https://example.test/actes.jpg";
    expect(ui(r,{type:"interactive",interactive:{type:"button"}},image,"phone").payload.interactive.header.image.link).toBe(image);
    expect(ui(r,{type:"text",text:{body:"مرحبا"}},image,"phone").payload.image).toEqual({link:image,caption:"مرحبا"});
    const doc = {type:"document",document:{link:"https://example.test/file.pdf"}};
    expect(ui(r,doc,image,"phone").payload).toBe(doc);
  });
});