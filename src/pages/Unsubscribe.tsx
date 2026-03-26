import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { Loader2, CheckCircle, XCircle, MailX } from "lucide-react";
import { Button } from "@/components/ui/button";

const Unsubscribe = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [state, setState] = useState<"loading" | "valid" | "already" | "error" | "done">("loading");

  useEffect(() => {
    if (!token) {
      setState("error");
      return;
    }
    const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/handle-email-unsubscribe?token=${token}`;
    fetch(url, { headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY } })
      .then(r => r.json())
      .then(data => {
        if (data.valid === false && data.reason === "already_unsubscribed") setState("already");
        else if (data.valid) setState("valid");
        else setState("error");
      })
      .catch(() => setState("error"));
  }, [token]);

  const handleUnsubscribe = async () => {
    setState("loading");
    try {
      const { data } = await supabase.functions.invoke("handle-email-unsubscribe", { body: { token } });
      if (data?.success) setState("done");
      else if (data?.reason === "already_unsubscribed") setState("already");
      else setState("error");
    } catch { setState("error"); }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4" dir="rtl">
      <div className="fixed inset-0 gradient-hero pointer-events-none" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 max-w-md w-full text-center">
        <div className="glass-strong rounded-2xl p-8 space-y-6">
          {state === "loading" && <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />}
          {state === "valid" && (
            <>
              <MailX className="w-14 h-14 text-destructive mx-auto" />
              <h1 className="text-2xl font-black text-foreground">ביטול הרשמה</h1>
              <p className="text-muted-foreground">לחץ לאישור ביטול קבלת הודעות מייל</p>
              <Button onClick={handleUnsubscribe} variant="destructive" className="w-full font-bold">אישור ביטול הרשמה</Button>
            </>
          )}
          {state === "done" && (
            <>
              <CheckCircle className="w-14 h-14 text-green-500 mx-auto" />
              <h1 className="text-2xl font-black text-foreground">בוטל בהצלחה ✅</h1>
              <p className="text-muted-foreground">לא תקבלו יותר הודעות מייל מאיתנו</p>
            </>
          )}
          {state === "already" && (
            <>
              <CheckCircle className="w-14 h-14 text-muted-foreground mx-auto" />
              <h1 className="text-2xl font-black text-foreground">כבר בוטל</h1>
              <p className="text-muted-foreground">ההרשמה שלך כבר בוטלה בעבר</p>
            </>
          )}
          {state === "error" && (
            <>
              <XCircle className="w-14 h-14 text-destructive mx-auto" />
              <h1 className="text-2xl font-black text-foreground">שגיאה</h1>
              <p className="text-muted-foreground">הקישור אינו תקין או שפג תוקפו</p>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Unsubscribe;
