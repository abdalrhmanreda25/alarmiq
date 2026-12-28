/**
 * Text may use **bold** and [links](href). A link to "/privacy" and the like
 * goes to that page in the reader's language. {email} becomes the address in
 * lib/site.ts.
 */
export type Block = string | string[];

export type Section = { id: string; title: string; blocks: Block[] };

export type Doc = {
  title: string;
  description: string;
  updated?: string;
  sections: Section[];
};

export type Content = {
  description: string;
  nav: { features: string; support: string; download: string; menu: string };
  footer: { privacy: string; terms: string; deleteData: string; support: string; rights: string };
  onThisPage: string;
  updatedLabel: string;
  home: {
    title: string;
    lead: string;
    play: string;
    appStore: string;
    demo: {
      label: string;
      first: string;
      last: string;
      count: string;
      fewer: string;
      more: string;
      /** {n} alarms, {gap} minutes apart. */
      summary: string;
      summaryAbout: string;
    };
    wake: { title: string; body: string; shots: { math: string; memory: string; shake: string } };
    trip: { title: string; body: string; map: string; arrival: string };
    dawn: { title: string; body: string; sunriseTitle: string; sunriseBody: string; shot: string };
    rest: { title: string; items: Record<"insights" | "voice" | "bedtime" | "clock" | "stopwatch" | "game", { title: string; body: string }> };
    privacy: { title: string; body: string; link: string };
    get: { title: string; body: string };
  };
  docs: Record<"privacy" | "terms" | "delete-data" | "support", Doc>;
};
