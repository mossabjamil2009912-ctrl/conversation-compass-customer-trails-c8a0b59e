import { Download, Eye, FileText, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { shareBlob } from "@/lib/file-share";

export type AssistantFile = { title: string; url: string | null; media_type: string; blob?: Blob };
export function AssistantFileCard({ file, onOpen }: { file: AssistantFile; onOpen: (file: AssistantFile) => void }) {
  return <div className="mt-2 rounded-xl border border-border bg-background p-2">
    <div className="mb-2 flex items-center gap-2 text-xs font-semibold">
      <FileText className="h-4 w-4 shrink-0 text-primary" /><span className="line-clamp-2">{file.title}</span>
    </div>
    {file.url ? <div className="flex gap-2">
      <Button size="sm" onClick={() => onOpen(file)} className="flex-1 gap-1"><Eye className="h-3.5 w-3.5" />فتح</Button>
      {file.blob && <Button size="sm" variant="outline" aria-label="مشاركة الملف" onClick={() => { if (file.blob) void shareBlob(file.blob, `${file.title}.pdf`); }}><Share2 className="h-3.5 w-3.5" /></Button>}
      {file.media_type !== "youtube" && <a href={file.url} download={`${file.title}.${file.media_type === "video" ? "mp4" : "pdf"}`} className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-border px-2 py-1.5 text-xs"><Download className="h-3.5 w-3.5" />تحميل</a>}
    </div> : <p className="text-xs text-muted-foreground">الملف غير متاح حالياً</p>}
  </div>;
}