/*
 * Meta Conversions API — evento de compra SERVER-SIDE (skill conversion-tracking,
 * Passo 4). Disparado no webhook, após o pagamento ser confirmado. É mais
 * confiável que o Pixel do navegador (não é bloqueado por ad-blocker e funciona
 * mesmo se o comprador fechar a aba).
 *
 * Deduplicação: usamos o `stripe_session_id` como `event_id`. Como o Purchase é
 * enviado APENAS por aqui (nunca no client), o event_id serve para o Meta ignorar
 * reenvios do mesmo webhook, não para deduplicar contra um evento de browser.
 */
import "server-only";
import crypto from "crypto";
import { getEnv } from "./env";

// Mesmo padrão embutido usado em components/MetaPixel.tsx — ver comentário lá.
const DEFAULT_PIXEL_ID = "1589473396232927";

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value.trim().toLowerCase()).digest("hex");
}

export interface MetaPurchaseInput {
  eventId: string;
  email?: string | null;
  valueCents: number;
  currency: string; // ex: "brl"
  fbp?: string | null;
  fbc?: string | null;
  eventSourceUrl?: string | null;
}

/** Envia o evento Purchase para a Conversions API. No-op se o tracking do Meta
 *  não estiver configurado (não é erro — apenas significa que está desligado). */
export async function sendMetaPurchase(input: MetaPurchaseInput): Promise<void> {
  const pixelId = getEnv("NEXT_PUBLIC_META_PIXEL_ID") ?? DEFAULT_PIXEL_ID;
  // O token da Conversions API não tem como ser gerado por API — é uma ação
  // manual do dono da conta no Events Manager (Configurações > Conversions
  // API > Gerar token de acesso). Sem ele, o Purchase server-side fica
  // desligado, mas o Pixel do navegador continua funcionando normalmente.
  const token = getEnv("META_CONVERSIONS_API_TOKEN");
  if (!token) return;

  const userData: Record<string, unknown> = {};
  if (input.email) userData.em = [sha256(input.email)];
  if (input.fbp) userData.fbp = input.fbp;
  if (input.fbc) userData.fbc = input.fbc;

  const body: Record<string, unknown> = {
    data: [
      {
        event_name: "Purchase",
        event_time: Math.floor(Date.now() / 1000),
        event_id: input.eventId,
        action_source: "website",
        ...(input.eventSourceUrl ? { event_source_url: input.eventSourceUrl } : {}),
        user_data: userData,
        custom_data: {
          currency: input.currency.toUpperCase(),
          value: input.valueCents / 100,
        },
      },
    ],
  };

  const testCode = getEnv("META_TEST_EVENT_CODE");
  if (testCode) body.test_event_code = testCode;

  const res = await fetch(
    `https://graph.facebook.com/v21.0/${pixelId}/events?access_token=${encodeURIComponent(token)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  );

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Meta CAPI ${res.status}: ${text.slice(0, 300)}`);
  }
}
