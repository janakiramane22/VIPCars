import styles from "./TrustBar.module.css";

export function TrustBar() {

  const items = [
    {
      key: "inspection",
      title: "Mechanic Inspection",
      desc: "Checked by our showroom mechanic before sale.",
    },
    {
      key: "documents",
      title: "Document Verification",
      desc: "RC, insurance, and available vehicle history.",
    },
    {
      key: "finance",
      title: "Car Loan & EMI Help",
      desc: "Guidance on loan options, insurance, and RC transfer.",
    },
    {
      key: "sell",
      title: "Sell Your Car Directly",
      desc: "Sell your car directly at our showroom.",
    },
  ];

  return (
    <section className={styles.section} aria-label={"Dealership capabilities"}>
      <div className={styles.inner}>
        <ul className={styles.strip}>
          {items.map((item) => (
            <li key={item.key} className={styles.item}>
              <h2 className={styles.title}>{item.title}</h2>
              <p className={styles.desc}>{item.desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
