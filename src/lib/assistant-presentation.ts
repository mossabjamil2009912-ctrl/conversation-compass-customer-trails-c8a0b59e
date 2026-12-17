import { DOCUMENT_LABELS, documentWaitSeconds, type DocumentKind } from "./customer-documents";

export function assistantAnswerStyle(question: string): "detailed" | "focused" {
  // A targeted question wins even when it contains the word «مواصفات».
  if (/سعر|بكم|كم|عدد|mppt|price|how many|how much/i.test(question)) return "focused";
  return /مواصفات|مميزات|تفاصيل|اشرح|مقارنه|مقارنة|specifications|specs|features|explain|compare/i.test(question) ? "detailed" : "focused";
}

export const assistantDelivery = (customer: boolean, kind: DocumentKind) =>
  customer && documentWaitSeconds(kind) > 0 ? "whatsapp" : "inline";

export function assistantRequestLink(kind: DocumentKind, quoteNo: string, code: string) {
  const message = `أريد ${DOCUMENT_LABELS[kind]} لمنظومة عرض السعر ${quoteNo}. رمز الطلب: ${code}`;
  return `https://wa.me/967785588400?text=${encodeURIComponent(message)}`;
}

export const assistantRequestNotice = (kind: DocumentKind) =>
  `لطلب ${DOCUMENT_LABELS[kind]} لمنظومتك، يُرجى إشعارنا وتأكيد طلبك عبر واتساب بالضغط على الزر أدناه وإرسال الرسالة الجاهزة. سيصلك ملف PDF على واتساب خلال دقائق من تأكيد الطلب.`;