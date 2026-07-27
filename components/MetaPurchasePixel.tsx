"use client";

import { useEffect, useRef } from "react";
import { trackPixel } from "@/lib/trackingClient";

/*
 * Dispara o evento Purchase do Meta Pixel no navegador, na página /obrigado,
 * só quando o pagamento já está confirmado (ver app/obrigado/page.tsx).
 * Usa o mesmo `eventId` (stripe session.id) que o Purchase server-side em
 * lib/meta.ts, para o Meta deduplicar os dois disparos como um único evento.
 */
export function MetaPurchasePixel({
  eventId,
  valueCents,
  currency,
}: {
  eventId: string;
  valueCents: number;
  currency: string;
}) {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    trackPixel(
      "Purchase",
      { value: valueCents / 100, currency: currency.toUpperCase() },
      eventId,
    );
  }, [eventId, valueCents, currency]);

  return null;
}
