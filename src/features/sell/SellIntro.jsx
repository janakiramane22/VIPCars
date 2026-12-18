import styles from "../../pages/SellCar.module.css";

const SELL_STEPS = [
  {
    num: "01",
    title: "Enter vehicle & photos",
    desc: "Share your car details, condition, and optional local photos for our team to evaluate.",
  },
  {
    num: "02",
    title: "Review & continue to WhatsApp",
    desc: "Check your details and send a direct WhatsApp enquiry to VIP CARS. Nothing is posted publicly.",
  },
  {
    num: "03",
    title: "Inspection & offer",
    desc: "Our staff contact you to arrange a physical showroom inspection before any offer.",
  },
];

const EXCHANGE_STEPS = [
  {
    num: "01",
    title: "My current car",
    desc: "Enter your existing car details, condition, and select local photos for valuation.",
  },
  {
    num: "02",
    title: "Car I want (Optional)",
    desc: "Pick a VIP CARS vehicle or tell us your preferred brand, model, and budget.",
  },
  {
    num: "03",
    title: "Inspection & valuation",
    desc: "Review your details, continue to WhatsApp, and our team will arrange inspection and discuss exchange options.",
  },
];

export function SellIntro({ isExchange }) {
  const steps = isExchange ? EXCHANGE_STEPS : SELL_STEPS;

  return (
    <>
      <div className={styles.header}>
        <span className={styles.eyebrow}>{isExchange ? "EXCHANGE CAR" : "SELL MY CAR"}</span>
        <h1 className={styles.title}>
          {isExchange
            ? "Exchange your existing car with VIP CARS"
            : "Sell your car directly to VIP CARS"}
        </h1>
        <p className={styles.subtitle}>
          {isExchange
            ? "Share your current car details and what you are looking for. Final valuation depends on a physical showroom inspection."
            : "Share your car details and photos for an initial valuation enquiry. Submitting this form does not guarantee a purchase offer; final price is confirmed after a showroom inspection."}
        </p>
      </div>

      <ol className={styles.stepsGrid}>
        {steps.map((step) => (
          <li key={step.num} className={styles.stepCard}>
            <span className={styles.stepNum}>{step.num}</span>
            <h2 className={styles.stepTitle}>{step.title}</h2>
            <p className={styles.stepDesc}>{step.desc}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
