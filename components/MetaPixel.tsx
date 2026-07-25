"use client";

import Script from "next/script";

// Pixel Ebooksdrive (Meta Ads Manager) — padrão embutido para não depender de
// configuração manual na Vercel. NEXT_PUBLIC_META_PIXEL_ID, se definido,
// sobrescreve este valor (ex: para trocar de conta/pixel sem novo deploy).
const DEFAULT_PIXEL_ID = "1589473396232927";

/*
 * Meta Pixel (client-side, skill conversion-tracking Passo 3). Dispara
 * PageView no carregamento; o evento InitiateCheckout é disparado no clique
 * do CTA (ver LandingClient). O evento Purchase NÃO é disparado aqui — só
 * server-side (via Conversions API), para não contar "venda" sem pagamento
 * confirmado.
 */
export function MetaPixel() {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID || DEFAULT_PIXEL_ID;

  return (
    <>
      <Script id="meta-pixel" strategy="afterInteractive">
        {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${pixelId}');fbq('track','PageView');`}
      </Script>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
    </>
  );
}
