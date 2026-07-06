import React from "react";
import { createRoot } from "react-dom/client";
import { OnrampEngine } from "../src";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div style={{ marginBottom: 28 }}>
    <p style={{ fontSize: 12, opacity: 0.7, margin: "0 0 8px" }}>{title}</p>
    {children}
  </div>
);

createRoot(document.getElementById("root")!).render(
  <div style={{ padding: 28, maxWidth: 540, margin: "0 auto" }}>
    <h1 style={{ fontSize: 18, fontWeight: 700 }}>@cyrusthegreat/onramp-engine — demo</h1>

    <Section title="1 · Default — staging (test mode, all 'soon', no keys)">
      <OnrampEngine token="USDC" amount="25" />
    </Section>

    <Section title="2 · One key wired (Onramper → not 'soon'), still staging">
      <OnrampEngine token="USDC" keys={{ onramperApiKey: "pk_test_123" }} />
    </Section>

    <Section title="3 · Production mode + fixed recipient + brand hidden">
      <OnrampEngine
        env="production"
        token="ETH"
        recipientAddress="0x35Fe77E4E8b4AF616F2b540Ea143b6e27e512cc8"
        showBrand={false}
      />
    </Section>
  </div>,
);
