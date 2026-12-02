"use client";

import { useActionState } from "react";
import { Loader2, MailCheck, Send } from "lucide-react";
import { deliverDigitalItemAction, type AdminActionState } from "@/app/actions/admin";

export function DeliverDigitalButton({
  itemId,
  delivered,
  canDeliver,
}: {
  itemId: string;
  delivered: boolean;
  canDeliver: boolean;
}) {
  const [state, action, pending] = useActionState<AdminActionState, FormData>(
    deliverDigitalItemAction,
    undefined,
  );

  return (
    <div className="mt-2">
      <form action={action}>
        <input type="hidden" name="itemId" value={itemId} />
        <button
          type="submit"
          disabled={pending || !canDeliver}
          className="flex items-center gap-1.5 rounded-md border border-white/15 px-2.5 py-1.5 text-[9px] font-semibold tracking-[0.06em] uppercase transition-colors hover:border-white/35 disabled:opacity-40"
        >
          {pending ? (
            <Loader2 className="size-3 animate-spin" />
          ) : delivered ? (
            <><Send className="size-3" /> Reenviar entrega</>
          ) : (
            <><MailCheck className="size-3" /> Enviar entrega digital</>
          )}
        </button>
      </form>
      {!canDeliver ? (
        <p className="mt-1.5 text-[9px] leading-relaxed text-amber-200/80">
          Confirme o pagamento do pedido para liberar a entrega.
        </p>
      ) : null}
      {state?.error ? <p className="mt-1.5 text-[10px] leading-relaxed text-red-300">{state.error}</p> : null}
      {state?.success ? <p className="mt-1.5 text-[10px] leading-relaxed text-emerald-300">{state.success}</p> : null}
    </div>
  );
}
