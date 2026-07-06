# @cyrusthegreat/onramp-engine

Drop-in **multi-provider crypto onramp** widget — buy crypto with Apple Pay / Google Pay / card, choosing from a curated set of providers. One self-contained React component.

- **No Tailwind, no CSS import** — all styling is inline + theme-able
- **No backend** — each provider opens its hosted onramp in a new tab
- **Config via props** — provider keys, wallet, amount, token, accent, theme
- **Curated providers**, ordered by low/fast KYC (Onramper aggregator first)
- Ships the **⚡ engine by cyrusthegreat** mark (opt out with `showBrand={false}`)

> Card / Apple Pay / Google Pay always require at least light KYC (card-network + AML). Onramps deliver crypto on **mainnet**.

## Install

```bash
npm i @cyrusthegreat/onramp-engine
```

`react` / `react-dom` are peer dependencies (>=17).

## Use

```tsx
import { OnrampEngine } from "@cyrusthegreat/onramp-engine";

<OnrampEngine
  recipientAddress="0xYourWallet"     // optional — omit and the buyer enters their own
  amount="25"
  token="USDC"
  theme="dark"                          // or "light"
  accentColor="#E5B33D"                 // default cyrusthegreat gold
  keys={{
    onramperApiKey: "pk_prod_…",        // aggregator — biggest bang
    rampHostApiKey: "…",
    guardarianUrl: "https://…",         // full partner widget URL
    mercuryoUrl: "https://…",
    alchemyPayUrl: "https://…",
    onrampMoneyUrl: "https://…",
  }}
/>
```

Any key left unset → that provider's button opens the provider's site with a `setup` marker (still usable), so the widget works out of the box and lights up per-provider as you add keys.

## Props

| Prop | Type | Default | |
|---|---|---|---|
| `recipientAddress` | `string` | — | deliver-to wallet; omit → buyer enters their own |
| `amount` | `string` | — | fiat amount hint |
| `token` | `string` | — | target crypto symbol |
| `keys` | `OnrampEngineKeys` | `{}` | provider apiKeys / partner URLs |
| `accentColor` | `string` | `#E5B33D` | |
| `theme` | `"dark" \| "light"` | `"dark"` | |
| `showBrand` | `boolean` | `true` | the "engine by cyrusthegreat" footer |
| `className` / `style` | | | outer container overrides |

## Non-React sites

Use the hosted static-iframe embed instead:

```html
<iframe src="https://cyrusthegreat.dev/embed/onramp?token=USDC&amount=25"
        width="460" height="420" style="border:0;border-radius:12px" loading="lazy"></iframe>
```

Generate one at [cyrusthegreat.dev/get-embed](https://cyrusthegreat.dev/get-embed).

## License

MIT © Human Khoobsirat · [cyrusthegreat.dev](https://cyrusthegreat.dev)
