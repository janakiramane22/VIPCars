import styles from "../../pages/SellCar.module.css";

export function SellIntro() {
  const steps = [
    { num: "01", title: "Enter vehicle & photos", desc: "Share your car details, condition, and optional photos for our team to evaluate." },
    { num: "02", title: "Review & submit", desc: "Check your details and send a direct enquiry to VIP CARS. This is not posted publicly." },
    { num: "03", title: "Inspection & offer", desc: "Our staff contact you to arrange a physical showroom inspection before any offer." },
  ];

  return (
    <>
      <div className={styles.header}>
        <span className={styles.eyebrow}>{"SELL MY CAR"}</span>
        <h1 className={styles.title}>
          {"Sell your car directly to VIP CARS"}
        </h1>
        <p className={styles.subtitle}>
          {"Share your car details and photos for an initial valuation enquiry. Submitting this form does not guarantee a purchase offer; final price is confirmed after a showroom inspection."}
        </p>
      </div>

      <section className={styles.stepsGrid} aria-label={"How the process works"}>
        {steps.map((step) => (
          <div key={step.num} className={styles.stepCard}>
            <span className={styles.stepNum}>{step.num}</span>
            <h2 className={styles.stepTitle}>{step.title}</h2>
            <p className={styles.stepDesc}>{step.desc}</p>
          </div>
        ))}
      </section>
    </>
  );
}
