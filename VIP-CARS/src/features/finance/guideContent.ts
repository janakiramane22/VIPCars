export const BENEFITS = [
  {
    title: "Clear loan guidance",
    desc: "Our team explains available used-car finance options and eligibility in plain language.",
  },
  {
    title: "Insurance & RC support",
    desc: "Assistance with vehicle insurance renewal and RC transfer alongside your loan process.",
  },
  {
    title: "General or car-specific",
    desc: "Enquire even if you haven't picked a car yet. We help you plan your budget.",
  },
  {
    title: "Dedicated showroom support",
    desc: "Our Coimbatore staff explain all terms and paperwork clearly before you proceed.",
  },
] as const;

export const FINANCE_TERMS = [
  {
    label: "EMI",
    desc: "Monthly instalment paid toward your car loan.",
  },
  {
    label: "Down Payment",
    desc: "Initial amount paid upfront; reduces the loan amount.",
  },
  {
    label: "Loan Tenure",
    desc: "Total repayment duration in months (e.g., 36 or 48 months).",
  },
  {
    label: "Interest Rate",
    desc: "Rate set by the finance provider based on your profile.",
  },
] as const;

export const PROCESS_STEPS = [
  { num: "01", title: "Submit enquiry", desc: "Share your name, phone, and optional car or budget." },
  { num: "02", title: "Staff follow-up", desc: "Our team calls or messages you to discuss options." },
  { num: "03", title: "Eligibility & docs", desc: "We explain lender requirements and needed documents." },
  { num: "04", title: "Finance application", desc: "Loan application and approval proceed with the lender." },
] as const;

export const FAQS = [
  {
    q: "Is loan approval or the estimated EMI guaranteed?",
    a: "No. All EMI figures are estimates only. Final interest rates, loan amount, and approval depend on the finance provider and your eligibility.",
  },
  {
    q: "Can I submit a finance enquiry without choosing a car?",
    a: "Yes. You can leave the vehicle selection blank and share your preferred budget or down payment to explore options.",
  },
  {
    q: "Are insurance, RC transfer, or processing fees included in the EMI?",
    a: "No. Processing fees, insurance, and RC transfer charges are separate from the estimated EMI and are explained clearly by our staff.",
  },
  {
    q: "Do I need to upload sensitive financial documents here?",
    a: "No. Do not share bank passwords or sensitive documents on this initial form. Documents are collected securely only when you proceed with an application.",
  },
] as const;
