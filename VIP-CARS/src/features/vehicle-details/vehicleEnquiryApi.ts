export type VehicleEnquiryStatus = "Pending" | "Contacted" | "Follow-up" | "Reserved" | "Sold" | "Closed";

export type VehicleEnquiryRecord = {
  enquiryId: string;
  vehicleId: string;
  status: VehicleEnquiryStatus;
  submittedAt: string;
  customerName: string;
  customerPhone: string;
  preferredTime?: string;
  note?: string;
};

export type CreateVehicleEnquiryPayload = {
  vehicleId: string;
  status: "Pending";
  submittedAt: string;
  customerName: string;
  customerPhone: string;
  preferredTime?: string;
  note?: string;
};
