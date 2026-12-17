import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CatalogAssistant } from "@/components/catalogs/CatalogAssistant";
const fake = vi.hoisted(() => ({ prepare: vi.fn(), download: vi.fn(), talk: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/assistant-quote.functions", () => ({ talkQuote: fake.talk }));
vi.mock("@/lib/assistant-documents.functions", () => ({ prepareAssistantDocument: fake.prepare, downloadAssistantDocument: fake.download, finishAssistantDocument: vi.fn() }));
vi.mock("@/lib/catalogs.functions", () => ({ findCatalogFile: async () => null }));
vi.mock("@/components/PdfView", () => ({ PdfView: () => <div>معاينة PDF</div> }));
vi.mock("@/lib/use-back-layer", () => ({ useBackLayer: vi.fn() }));
beforeEach(() => {
  vi.clearAllMocks();
  Element.prototype.scrollIntoView = vi.fn();
  fake.talk.mockResolvedValue({ token: "token-test", quoteNo: "ACTES-Q-123", handled: true, result: { step: { id: "result", terminal: true, options: [], fields: [] }, state: { answers: [] } }, draft: {} });
  fake.prepare.mockResolvedValue({ ready: true, code: "DOC-0123456789ABCDEF0123" });
  fake.download.mockResolvedValue({ url: "https://example.test/file.pdf" });
});
afterEach(cleanup);
function mount(customer: boolean) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return render(<QueryClientProvider client={client}><CatalogAssistant customer={customer} /></QueryClientProvider>);
}
async function quote() {
  fireEvent.click(screen.getByRole("button", { name: "المساعد الذكي", exact: true }));
  fireEvent.change(screen.getByPlaceholderText("اكتب سؤالك…"), { target: { value: "أريد منظومة" } });
  fireEvent.click(screen.getByRole("button", { name: "إرسال", exact: true }));
  await screen.findByRole("button", { name: "عرض السعر", exact: true });
}
it("does not show the quote until clicked and replaces its button with one file", async () => {
  mount(true); await quote();
  expect(screen.queryByRole("button", { name: "فتح", exact: true })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "عرض السعر", exact: true }));
  const slot = screen.getByTestId("assistant-document-quote");
  await within(slot).findByRole("button", { name: "فتح", exact: true });
  expect(screen.queryByRole("button", { name: "عرض السعر", exact: true })).toBeNull();
  expect(screen.getAllByRole("button", { name: "فتح", exact: true })).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "كتالوجات المنتجات", exact: true }));
  await within(screen.getByTestId("assistant-document-catalogs")).findByRole("button", { name: "فتح", exact: true });
  expect(screen.queryByRole("button", { name: "كتالوجات المنتجات", exact: true })).toBeNull();
});
it("customer studies show the confirmation link without exposing a downloadable file", async () => {
  mount(true); await quote();
  fireEvent.click(screen.getByRole("button", { name: "دراسة الأداء السنوي", exact: true }));
  const link = await screen.findByRole("link", { name: "إشعار وتأكيد الطلب عبر واتساب", exact: true });
  expect(new URL(link.getAttribute("href")!).searchParams.get("text")).toContain("ACTES-Q-123");
  expect(fake.download).not.toHaveBeenCalled();
  expect(screen.queryByRole("button", { name: "فتح", exact: true })).toBeNull();
});
it("outside the customer path studies open as files instead of WhatsApp links", async () => {
  mount(false); await quote();
  fireEvent.click(screen.getByRole("button", { name: "مخطط SLD", exact: true }));
  const slot = screen.getByTestId("assistant-document-sld");
  fireEvent.click(await within(slot).findByRole("button", { name: "فتح", exact: true }));
  expect(screen.getByText("معاينة PDF")).toBeVisible();
  expect(screen.queryByRole("link", { name: "إشعار وتأكيد الطلب عبر واتساب", exact: true })).toBeNull();
});
it("preserves independent histories when switching active assistant contexts", async () => {
  const client = new QueryClient();
  const ui = (customerActive: boolean) => <QueryClientProvider client={client}><CatalogAssistant customer active={customerActive} /><CatalogAssistant active={!customerActive} /></QueryClientProvider>;
  const view = render(ui(false)); await quote();
  view.rerender(ui(true));
  fireEvent.click(screen.getByRole("button", { name: "المساعد الذكي", exact: true }));
  expect(screen.queryByRole("button", { name: "عرض السعر", exact: true })).toBeNull();
  view.rerender(ui(false));
  fireEvent.click(screen.getByRole("button", { name: "المساعد الذكي", exact: true }));
  expect(screen.getByRole("button", { name: "عرض السعر", exact: true })).toBeVisible();
});
