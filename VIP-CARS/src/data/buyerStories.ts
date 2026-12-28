export type ProcessStep = {
  step: string;
  title: string;
  desc: string;
};

export const TRUST_PILLARS = [
  "Inspected by our own mechanic",
  "Written inspection report",
  "Verified RC & available service history",
  "Direct Coimbatore showroom handover",
] as const;

export const BUYING_PROCESS: ProcessStep[] = [
  {
    step: "01",
    title: "Browse available cars",
    desc: "Compare asking price, year, kilometres, fuel, transmission, and availability before you visit.",
  },
  {
    step: "02",
    title: "Review inspection & documents",
    desc: "Ask our team for the written in-house mechanic inspection report, RC verification, and available service/repair records.",
  },
  {
    step: "03",
    title: "Visit & test drive in Coimbatore",
    desc: "Call or message on WhatsApp to confirm availability and schedule a showroom inspection and test drive.",
  },
  {
    step: "04",
    title: "Finance, insurance & RC support",
    desc: "Get straightforward guidance on loan eligibility, insurance renewal, and registration transfer at handover.",
  },
];
