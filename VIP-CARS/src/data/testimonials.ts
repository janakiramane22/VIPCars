export type TestimonialItem = {
  id: string;
  isPlaceholder: boolean;
  vehicleModel: string;
  customerName: string;
  location: string;
  quote: string;
  photoAlt: string;
  photoSrc?: string;
};

// Development placeholders only: replace with client-approved delivery photos and quotes before launch.
export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "delivery-01",
    isPlaceholder: true,
    vehicleModel: "Vehicle model pending",
    customerName: "Buyer 01 (Placeholder)",
    location: "Gandhipuram, Coimbatore",
    quote: "Placeholder: awaiting client-approved buyer testimonial for this delivery.",
    photoAlt: "Customer vehicle delivery photo placeholder 1",
  },
  {
    id: "delivery-02",
    isPlaceholder: true,
    vehicleModel: "Vehicle model pending",
    customerName: "Buyer 02 (Placeholder)",
    location: "Gandhipuram, Coimbatore",
    quote: "Placeholder: awaiting client-approved buyer testimonial for this delivery.",
    photoAlt: "Customer vehicle delivery photo placeholder 2",
  },
  {
    id: "delivery-03",
    isPlaceholder: true,
    vehicleModel: "Vehicle model pending",
    customerName: "Buyer 03 (Placeholder)",
    location: "Gandhipuram, Coimbatore",
    quote: "Placeholder: awaiting client-approved buyer testimonial for this delivery.",
    photoAlt: "Customer vehicle delivery photo placeholder 3",
  },
  {
    id: "delivery-04",
    isPlaceholder: true,
    vehicleModel: "Vehicle model pending",
    customerName: "Buyer 04 (Placeholder)",
    location: "Gandhipuram, Coimbatore",
    quote: "Placeholder: awaiting client-approved buyer testimonial for this delivery.",
    photoAlt: "Customer vehicle delivery photo placeholder 4",
  },
  {
    id: "delivery-05",
    isPlaceholder: true,
    vehicleModel: "Vehicle model pending",
    customerName: "Buyer 05 (Placeholder)",
    location: "Gandhipuram, Coimbatore",
    quote: "Placeholder: awaiting client-approved buyer testimonial for this delivery.",
    photoAlt: "Customer vehicle delivery photo placeholder 5",
  },
];
