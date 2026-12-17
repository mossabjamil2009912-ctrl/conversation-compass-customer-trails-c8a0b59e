import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { prepareCustomerDocument, finishCustomerDocument, downloadCustomerDocument } from "@/lib/customer-documents.functions";
import { DOCUMENT_KINDS, DOCUMENT_LABELS, documentConfirmation, documentFilename, type DocumentKind } from "@/lib/customer-documents";
import { downloadBlob } from "@/lib/file-share";
import { useBackLayer } from "@/lib/use-back-layer";
import { PdfView } from "@/components/PdfView";
export function CustomerDocumentActions({ pw,hasSpec,ensureQuote,name,daily,loads }: {
  pw:string;hasSpec:boolean;ensureQuote?:((name:string)=>Promise<string>)|undefined;name:string;daily:number|null;loads:number[]|null;
}) {
  const prepare=useServerFn(prepareCustomerDocument),finish=useServerFn(finishCustomerDocument),download=useServerFn(downloadCustomerDocument);
  const [open,setOpen]=useState<DocumentKind|null>(null);
  const [customerName,setCustomerName]=useState(name === "Customer" ? "" : name);
  const request=useMutation({mutationFn:async (kind:DocumentKind) => {
    if (!ensureQuote) throw new Error("احفظ عرض السعر أولاً");
    const quoteId=await ensureQuote(customerName.trim() || "عميل ACTES");
    const result=await prepare({data:{pw,quoteId,kind,daily,loads}});
    if (!result.ready) {
      let bytes:Uint8Array;
      if (result.layout==="flow") {
        const {vectorFlowPdf}=await import("@/lib/dom-pdf");
        bytes=await vectorFlowPdf(result.html,{width:760,root:".qt",breakAt:".qt tr",mx:5,my:6});
      } else {
        const {htmlPagesToPdf}=await import("@/lib/html-pdf");
        bytes=await htmlPagesToPdf(result.html);
      }
      const uploaded=await supabase.storage.from("customer-documents").uploadToSignedUrl(result.path,result.uploadToken,new Blob([bytes as BlobPart],{type:"application/pdf"}),{contentType:"application/pdf"});
      if (uploaded.error) throw uploaded.error;
      await finish({data:{pw,code:result.code}});
    }
    const file=await download({data:{pw,code:result.code}});
    const response=await fetch(file.url);
    if (!response.ok) throw new Error("تعذر تنزيل الملف؛ حاول مجدداً");
    const blob=await response.blob();
    return { ...result,url:file.url,blob };
  }});
  const close=() => {if (!request.isPending) {setOpen(null);request.reset();}};
  useBackLayer(open!==null,close);
  return <>
    {DOCUMENT_KINDS.filter((kind)=>hasSpec || ["quote","catalogs"].includes(kind)).map((kind)=><button key={kind} type="button" className="rounded-xl border px-3 py-3 text-sm font-bold" onClick={()=>{request.reset();setOpen(kind);if(["quote","catalogs"].includes(kind) || customerName.trim().length >= 2) request.mutate(kind);}}>{DOCUMENT_LABELS[kind]}</button>)}
    {open && <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4"><section role="dialog" aria-label={DOCUMENT_LABELS[open]} dir="rtl" className={`flex w-full max-h-[90dvh] flex-col gap-4 overflow-y-auto rounded-xl bg-card p-5 text-center shadow-xl ${request.data && ["quote","catalogs"].includes(open) ? "max-w-4xl" : "max-w-md"}`}>
      <h2 className="text-base font-bold">{DOCUMENT_LABELS[open]}</h2>
      {!request.isPending && !request.data && !request.error && <form className="flex flex-col gap-3" onSubmit={(e)=>{e.preventDefault();if(customerName.trim().length >= 2) request.mutate(open);}}>
        <label className="text-sm">اسم العميل<input aria-label="اسم العميل" autoFocus required minLength={2} maxLength={120} value={customerName} onChange={(e)=>setCustomerName(e.target.value)} className="mt-2 h-12 w-full rounded-xl border bg-background px-3 text-center" /></label>
        <button type="submit" className="rounded-xl bg-primary px-3 py-3 text-sm font-bold text-primary-foreground">تجهيز الملف</button>
      </form>}
      {request.isPending && <p role="status">جارٍ تجهيز الملف من عرض السعر الخاص بك…</p>}
      {request.error && <p role="alert" className="text-sm text-destructive">{request.error instanceof Error?request.error.message:"تعذر تجهيز الملف؛ حاول مجدداً"}</p>}
      {request.data && <>
        {["quote","catalogs"].includes(open) ? <div className="h-[60dvh] min-h-0 overflow-auto"><PdfView url={request.data.url} autoRotate={false} /></div> : <>
          <p className="text-sm leading-7">الملف جاهز. اضغط لتأكيد الطلب من رقمك على واتساب؛ تبدأ مهلة الخمس دقائق عند وصول التأكيد إلى البوت.</p>
          <p className="text-sm leading-7">رسالة التأكيد: {documentConfirmation(open)}</p>
        </>}
        <a href={request.data.link} target="_blank" rel="noopener noreferrer" className="shrink-0 rounded-xl bg-primary px-3 py-3 text-sm font-bold text-primary-foreground">{["quote","catalogs"].includes(open) ? "إرسال الملف على واتساب الآن" : "تأكيد الطلب على واتساب"}</a>
        <a href={request.data.url} onClick={(e)=>{e.preventDefault();downloadBlob(request.data!.blob,documentFilename(open));}} className="shrink-0 rounded-xl border px-3 py-3 text-sm font-bold">تحميل PDF الآن</a>
        {request.data.status!=="prepared" && <p className="text-xs text-muted-foreground">طلب هذا الملف مسجل بالفعل؛ لن يكرر البوت إرساله.</p>}
      </>}
      <button type="button" onClick={close} disabled={request.isPending} className="shrink-0 rounded-xl border px-3 py-2 text-sm font-bold disabled:opacity-50">إغلاق</button>
    </section></div>}
  </>;
}
