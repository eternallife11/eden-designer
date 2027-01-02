import { useEffect, useState } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { registerConfirmHost, CONFIRM_IN_PAGE } from "@/lib/confirm";
import { useI18n } from "@/i18n";

/** In-page "Are you sure?" box for the browser-only test version (see lib/confirm.js). */
export function ConfirmHost() {
  const { t } = useI18n();
  const [ask, setAsk] = useState(null);
  useEffect(() => (CONFIRM_IN_PAGE ? registerConfirmHost(setAsk) : undefined), []);
  if (!CONFIRM_IN_PAGE) return null;
  const done = (ok) => { ask?.resolve(ok); setAsk(null); };
  return (
    <AlertDialog open={!!ask} onOpenChange={(open) => { if (!open) done(false); }}>
      <AlertDialogContent data-testid="confirm-dialog" className="max-w-[calc(100vw-32px)] sm:max-w-lg rounded-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle className="sr-only">{t("common.confirm")}</AlertDialogTitle>
          <AlertDialogDescription className="text-base text-[color:var(--ink)] whitespace-pre-line">{ask?.message}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel className="rounded-full min-h-[44px]" data-testid="confirm-no" onClick={() => done(false)}>{t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction className="eden-btn-primary rounded-full min-h-[44px]" data-testid="confirm-yes" onClick={() => done(true)}>{t("common.confirm")}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
