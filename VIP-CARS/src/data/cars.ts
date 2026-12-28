export type FuelType = "Petrol" | "Diesel" | "Hybrid" | (string & {});
export type TransmissionType = "Manual" | "Automatic" | (string & {});
export type AvailabilityStatus = "Available" | "Reserved" | "Sold";
export type HistoryStatus = "Available" | "Partial" | "Unavailable";

export type CarPhotoViewType =
  | "Front"
  | "Rear"
  | "Left Side"
  | "Right Side"
  | "Interior"
  | "Dashboard"
  | "Boot"
  | "Engine";

export type CarPhoto = {
  id: string;
  src: string;
  label: string;
  labelTa?: string;
  viewType: CarPhotoViewType;
  alt?: string;
};

export type CarListing = {
  id: string;
  brand: string;
  model: string;
  variant: string;
  year: number;
  km: number;
  fuel: FuelType;
  transmission: TransmissionType;
  status: AvailabilityStatus;
  priceLakhs: number;
  priceDisplay: string;
  ownership: string;
  bodyType: string;
  color: string;
  engine: string;
  rto: string;
  insurance: string;
  location: string;
  addedAt: string;
  image?: string;
  gallery?: CarPhoto[];
  documentsVerified: string[];
  inspectionSummary: string[];
  historyStatus: HistoryStatus;
  historyNotes: string;
  isMechanicVerified?: boolean;
};
