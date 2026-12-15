import styles from "./SellCarPage.module.css";

export function SellCarPage() {
  return (
    <section>
      <div className="sellmycar">
      <p>SELL MY CAR</p>
      <h1>Sell your car directly to VIP CARS</h1>
      <p>Share your car details and photos for an initial valuation enquiry. Submitting this form does not guarantee a purchase offer; final price is confirmed after a showroom inspection.</p>
      </div>
      <div name="" id="demo">
      <div className={styles.vechicle}>
        <p>01</p>
        <p>Enter vehicle & photos</p>
        <p>Share your car details, condition, and optional photos for our team to evaluate.</p>
      </div>
      <div className={styles.vechicle}>
        <p>02</p>
        <p>Review & submit</p>
        <p>Check your details and send a direct enquiry to VIP CARS. This is not posted publicly.</p>
      </div>
      <div className={styles.vechicle}>
        <p>03</p>
        <p>Inspection & offer</p>
        <p>Our staff contact you to arrange a physical showroom inspection before any offer.</p>
      </div>
      </div>

      <form action="">
        <p>Enquiry Type</p>
        <button className={styles.sellmycar}>Sell My Car</button>
        <h2>Vehicle Details</h2>
        <label htmlFor="">Vehicle Category</label>
        <select>
          <input type="text" name="" id="" />
          <option>Passenger Car(Sedan/SUV)</option>
          <option value="">Luxury Car</option>
        </select>
      </form>
    </section>
  );
}
