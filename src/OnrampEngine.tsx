import * as React from "react";

/**
 * @cyrusthegreat/onramp-engine
 *
 * A drop-in, framework-light crypto onramp widget: one card that lets a user
 * buy crypto with Apple Pay / Google Pay / card, choosing from a curated set
 * of providers. Self-contained — no Tailwind, no CSS import, no backend. All
 * styling is inline and theme-able; all config is via props.
 *
 * Card / Apple Pay / Google Pay rails always require at least light KYC
 * (card-network + AML). These providers are ordered by low/fast KYC, led by
 * Onramper (an aggregator that routes to the lowest-friction provider).
 *
 * Onramps deliver crypto on MAINNET.
 */

export interface OnrampEngineKeys {
  /** Onramper apiKey → buy.onramper.com. Aggregator (many providers + Apple/GPay). */
  onramperApiKey?: string;
  /** Ramp host API key → app.ramp.network. */
  rampHostApiKey?: string;
  /** Full Guardarian partner widget URL. */
  guardarianUrl?: string;
  /** Full Mercuryo partner widget URL. */
  mercuryoUrl?: string;
  /** Full Alchemy Pay partner widget URL. */
  alchemyPayUrl?: string;
  /** Full Onramp.money partner widget URL. */
  onrampMoneyUrl?: string;
}

export interface OnrampEngineProps {
  /** Wallet address crypto is delivered to. Omit → the buyer enters their own in the provider. */
  recipientAddress?: string;
  /** Fiat amount hint (e.g. "25"). */
  amount?: string;
  /** Target crypto symbol (e.g. "USDC"). */
  token?: string;
  /** Provider keys / partner URLs. Any left unset → that button opens the provider's site. */
  keys?: OnrampEngineKeys;
  /** Show the "engine by cyrusthegreat" footer (default true). */
  showBrand?: boolean;
  /**
   * "staging" (default) → sandbox: the full flow is testable but no real
   * money moves (Ramp uses its demo host; pass each provider's sandbox
   * key/URL). "production" → real purchases. Shows a "test mode" badge in
   * staging.
   */
  env?: "staging" | "production";
  className?: string;
  style?: React.CSSProperties;
}

// Locked to the cyrusthegreat identity — dark + gold — on purpose. The
// engine is a brand artifact; re-theming it (light, custom accent) would
// dilute the "engine by cyrusthegreat" mark, so those props were removed.
const ACCENT = "#E5B33D"; // cyrusthegreat gold

interface Provider {
  key: string;
  name: string;
  methods: string;
  kyc: string;
  kycGood: boolean;
  best?: boolean;
  configured: boolean;
  url: string;
}

function toQuery(o: Record<string, string | undefined>): string {
  return new URLSearchParams(
    Object.entries(o).filter(([, v]) => v) as [string, string][],
  ).toString();
}

function buildProviders(p: OnrampEngineProps): Provider[] {
  const k = p.keys ?? {};
  const { recipientAddress: to, amount, token } = p;
  const staging = (p.env ?? "staging") !== "production";
  const rampBase = staging ? "https://app.demo.ramp.network" : "https://app.ramp.network";
  return [
    {
      key: "onramper",
      name: "Onramper",
      methods: "Apple/Google Pay · card — 30+ providers",
      kyc: "routes to lowest KYC",
      kycGood: true,
      best: true,
      configured: !!k.onramperApiKey,
      url: k.onramperApiKey
        ? `https://buy.onramper.com/?${toQuery({ apiKey: k.onramperApiKey, mode: "buy", defaultCrypto: token?.toLowerCase(), defaultAmount: amount })}`
        : "https://onramper.com/",
    },
    {
      key: "guardarian",
      name: "Guardarian",
      methods: "Apple/Google Pay · card · bank",
      kyc: "no signup for small buys",
      kycGood: true,
      configured: !!k.guardarianUrl,
      url: k.guardarianUrl || "https://guardarian.com/",
    },
    {
      key: "mercuryo",
      name: "Mercuryo",
      methods: "Apple/Google Pay · card",
      kyc: "light KYC, small amounts",
      kycGood: true,
      configured: !!k.mercuryoUrl,
      url: k.mercuryoUrl || "https://mercuryo.io/",
    },
    {
      key: "ramp",
      name: "Ramp",
      methods: "Apple Pay · card",
      kyc: "light first-buy",
      kycGood: false,
      configured: !!k.rampHostApiKey,
      url: `${rampBase}/?${toQuery({
        hostApiKey: k.rampHostApiKey,
        userAddress: to,
        fiatValue: amount,
        fiatCurrency: amount ? "USD" : undefined,
      })}`,
    },
    {
      key: "alchemypay",
      name: "Alchemy Pay",
      methods: "Apple/Google Pay · 300+ methods",
      kyc: "low-KYC in some regions",
      kycGood: false,
      configured: !!k.alchemyPayUrl,
      url: k.alchemyPayUrl || "https://ramp.alchemypay.org/",
    },
    {
      key: "onrampmoney",
      name: "Onramp.money",
      methods: "UPI · SEPA · PIX · card",
      kyc: "lower KYC by region",
      kycGood: true,
      configured: !!k.onrampMoneyUrl,
      url: k.onrampMoneyUrl || "https://onramp.money/",
    },
  ];
}

// --- inline icons (no icon dependency) ---
const Icon = ({ d, size = 14, color }: { d: string; size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color ?? "currentColor"} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const CARD = "M2 8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 10h20";
const EXT = "M15 3h6v6M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5";
const ZAP = "M13 2 3 14h9l-1 8 10-12h-9z";

export const OnrampEngine: React.FC<OnrampEngineProps> = (props) => {
  const accent = ACCENT;         // locked to the cyrusthegreat gold identity
  const dark = true;             // dark-only, on brand
  const showBrand = props.showBrand ?? true;
  const staging = (props.env ?? "staging") !== "production";
  const providers = buildProviders(props);

  const c = {
    text: dark ? "#F5F0E6" : "#1c1a17",
    sub: dark ? "rgba(245,240,230,0.62)" : "rgba(28,26,23,0.6)",
    faint: dark ? "rgba(245,240,230,0.4)" : "rgba(28,26,23,0.45)",
    tileBg: `${accent}1a`,
    tileBgBest: `${accent}33`,
    border: `${accent}66`,
    good: "#34d399",
    ok: "#e6b23a",
  };

  const tile = (p: Provider): React.CSSProperties => ({
    display: "flex",
    flexDirection: "column",
    gap: 4,
    padding: "10px 12px",
    borderRadius: 10,
    border: `2px solid ${p.best ? accent : c.border}`,
    background: p.best ? c.tileBgBest : c.tileBg,
    textDecoration: "none",
    cursor: "pointer",
  });

  return (
    <div
      className={props.className}
      style={{
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        border: `2px solid ${accent}66`,
        background: `${accent}14`,
        borderRadius: 14,
        padding: 16,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        maxWidth: 460,
        boxSizing: "border-box",
        ...props.style,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 28, height: 28, borderRadius: "50%", background: `${accent}40`, display: "inline-flex", alignItems: "center", justifyContent: "center", color: accent }}>
          <Icon d={CARD} size={15} />
        </span>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: accent, lineHeight: 1.15 }}>Buy crypto — Apple Pay / Google Pay / card</span>
            {staging && (
              <span style={{ fontSize: 8, fontWeight: 700, textTransform: "uppercase", color: "#e6b23a", background: "#e6b23a26", border: "1px solid #e6b23a66", borderRadius: 3, padding: "1px 5px" }}>test mode</span>
            )}
          </div>
          <div style={{ fontSize: 10, color: c.sub }}>
            {staging
              ? <>Sandbox — full flow testable, <span style={{ color: c.text, fontWeight: 600 }}>no real money moves</span>.</>
              : <>Pick a provider. Delivered to your wallet on <span style={{ color: c.text, fontWeight: 600 }}>mainnet</span>.</>}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9 }}>
        {providers.map((p) => (
          <a key={p.key} href={p.url} target="_blank" rel="noreferrer noopener" style={tile(p)}
             title={p.configured ? `Buy via ${p.name}` : `${p.name} — set its key for pre-filled checkout; opens ${p.name} for now`}>
            <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: p.best ? accent : c.text }}>{p.name}</span>
                {p.best && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: 8, fontWeight: 700, textTransform: "uppercase", color: "#1c1a17", background: accent, borderRadius: 3, padding: "1px 4px" }}>
                    <Icon d={ZAP} size={8} color="#1c1a17" /> Best
                  </span>
                )}
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                {!p.configured && (
                  <span style={{ fontSize: 8, fontWeight: 700, textTransform: "uppercase", color: accent, background: `${accent}2e`, borderRadius: 3, padding: "1px 4px" }}>soon</span>
                )}
                <span style={{ color: accent, opacity: 0.85 }}><Icon d={EXT} size={13} /></span>
              </span>
            </span>
            <span style={{ fontSize: 10, color: c.sub, lineHeight: 1.2 }}>{p.methods}</span>
            <span style={{ fontSize: 9, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 5, color: p.kycGood ? c.good : c.ok }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: p.kycGood ? c.good : c.ok }} />
              {p.kyc}
            </span>
          </a>
        ))}
      </div>

      <div style={{ fontSize: 9, color: c.faint, lineHeight: 1.5 }}>
        Card / Apple / Google Pay always require at least light KYC (card-network + AML rules). "No-KYC below a limit" varies by country.
      </div>

      {showBrand && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 4, paddingTop: 6, borderTop: `1px solid ${accent}26` }}>
          <span style={{ color: accent, opacity: 0.7 }}><Icon d={ZAP} size={12} /></span>
          <span style={{ fontSize: 9, color: c.sub }}>
            engine by <a href="https://cyrusthegreat.dev" target="_blank" rel="noreferrer noopener" style={{ color: accent, fontWeight: 700, textDecoration: "none" }}>cyrusthegreat</a>
          </span>
        </div>
      )}
    </div>
  );
};
