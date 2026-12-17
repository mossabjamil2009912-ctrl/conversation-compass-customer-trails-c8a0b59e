import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { loginAccess } from "@/lib/quote-access.functions";

import { enterRememberedUser, rememberedUser, rememberUser } from "@/lib/remembered-user";

// Phone-only sign-in for the user path; the server checks the «فريق المستخدم» list.
export function UserLoginForm({ onOk }: { onOk: () => void }) {
  const login = useServerFn(loginAccess);
  const [phone, setPhone] = useState("");
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(true);
  const onOkRef = useRef(onOk);
  useEffect(() => {
    onOkRef.current = onOk;
  }, [onOk]);
  useEffect(() => {
    let active = true;
    void enterRememberedUser((identity) =>
      login({ data: { mode: "user", password: "", ...identity } }),
    )
      .then((entered) => {
        if (!active) return;
        if (entered) {
          onOkRef.current();
          return;
        }
        setBusy(false);
      })
      .catch(() => {
        if (!active) return;
        const saved = rememberedUser();
        if (saved) {
          setPhone(saved.phone);
        }
        setError("تعذر الدخول؛ تحقق من الاتصال");
        setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [login]);
  if (busy)
    return (
      <p role="status" className="text-center text-sm text-muted-foreground">
        جاري الدخول...
      </p>
    );
  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
          await login({ data: { mode: "user", password: "", phone } });
          rememberUser({ phone });
          onOk();
        } catch (x) {
          setError(
            (x as Error).message.includes("NOT_ALLOWED")
              ? "غير مسموح لك بالدخول، تواصل مع الإدارة"
              : "تعذر الدخول؛ تحقق من الاتصال",
          );
        } finally {
          setBusy(false);
        }
      }}
    >
      <label className="block text-sm font-semibold">
        رقم الجوال
        <input
          autoFocus
          dir="ltr"
          inputMode="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          autoComplete="tel"
          className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-right font-normal outline-none focus:ring-2 focus:ring-ring"
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button
        type="submit"
        className="w-full"
        disabled={busy || !phone.trim()}
      >
        {busy ? "جاري الدخول..." : "دخول"}
      </Button>
    </form>
  );
}
