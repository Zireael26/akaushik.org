// About section copy — single source for components/sections/About.tsx and
// app/llms-full.txt/route.ts. Edit here and both surfaces update. Mirrors
// the Services.tsx ↔ lib/services.ts pattern.
//
// paragraphs[] are markdown-light: **bold**, *italic*, and [text](url)
// links are supported by the renderInline helper in About.tsx (regex-based,
// no raw HTML strings, no third-party parser). Stay within that subset.

export const ABOUT_COPY = {
  kicker: 'The short version',
  lede: "I'm Abhishek — an AI engineer who builds agent systems that businesses can *actually* run.",
  paragraphs: [
    "For the last six years I've been shipping software. The past stretch has been AI and platform engineering, most recently on the agents framework behind Bluehost's AI products. Outside of that, I'm building [Neev](https://akaushik.org/work/neev), an operations platform for Indian FMCG, pharma and dairy distributors, because the most exciting place for AI right now isn't another consumer chatbot. It's the **63 million businesses** still running on WhatsApp messages and paper ledgers, 6.34 crore per the National Sample Survey Office's 2017 [Key Indicators of Unincorporated Non-Agricultural Enterprises](https://www.mospi.gov.in/sites/default/files/press_release/press_noteNSS_KI_73_2.34_29jun17.pdf).",
    "My way into AI was [Neural Networks: Zero to Hero](https://karpathy.ai/zero-to-hero.html), Andrej Karpathy's video course on building neural networks from scratch in code. I didn't just watch it. I built micrograd and makemore from scratch to understand what I was watching. That habit, going to the foundations rather than the abstractions, is how I work on most things. Including this site.",
  ],
  meta: [
    { label: 'Now', value: 'Bluehost · agents framework backend' },
    { label: 'Founder', value: 'Neev · VeriCite' },
    { label: 'CTO', value: 'curat.money' },
    { label: 'Writes', value: 'agent systems · AI for traditional business' },
  ],
} as const;
