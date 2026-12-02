"use client";

import { useActionState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { updateOrderStatusAction, type AdminActionState } from "@/app/actions/admin";

const STATUSES = [
  { value: "PENDING", label: "Aguardando pagamento" },
  { value: "PAID", label: "Pago / confirmado" },
  { value: "PROCESSING", label: "Em preparação" },
  { value: "SHIPPED", label: "Enviado" },
  { value: "COMPLETED", label: "Concluído" },
  { value: "CANCELLED", label: "Cancelado (devolve estoque)" },
  { value: "REFUNDED", label: "Reembolsado" },
];

export function OrderStatusForm({
  orderId,
  status,
}: {
  orderId: string;
  status: string;
}) {
  const [state, action, pending] = useActionState<AdminActionState, FormData>(
    updateOrderStatusAction,
    undefined,
  );

  return (
    <form action={action} className="mt-4">
      <input type="hidden" name="orderId" value={orderId} />
      <label htmlFor="status" className="mb-2 block text-[11px] text-smoke">Novo status</label>
      <select id="status" name="status" defaultValue={status} className="field h-10 text-xs">
        {STATUSES.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      <button type="submit" disabled={pending} className="btn-primary mt-3 h-10 w-full text-[10px]">
        {pending ? <Loader2 className="size-3.5 animate-spin" /> : <><RefreshCw className="size-3.5" /> Atualizar status</>}
      </button>
      {state?.error ? <p className="mt-2 text-[10px] leading-relaxed text-red-300">{state.error}</p> : null}
      {state?.success ? <p className="mt-2 text-[10px] leading-relaxed text-emerald-300">{state.success}</p> : null}
      <p className="mt-2 text-[9px] leading-relaxed text-smoke/60">
        Confirmar pagamento libera a entrega digital e envia o e-mail de confirmação.
        Cancelar devolve os itens ao estoque.
      </p>
    </form>
  );
}
