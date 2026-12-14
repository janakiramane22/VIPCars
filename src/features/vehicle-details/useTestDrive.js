import { useState } from "react";
import { whatsappLink } from "../../utils/contact.js";

export function buildEnquiryMessage(car, preferredTime = "", extraNote = "") {
  if (!car) return "";

  const baseLines = [
    car.id ? `Vehicle ID: ${car.id}` : null,
    car.brand || car.model
      ? `Vehicle: ${[car.brand, car.model].filter(Boolean).join(" ")}`
      : null,
    car.year !== undefined && car.year !== null ? `Year: ${car.year}` : null,
    car.color ? `Colour: ${car.color}` : null,
  ].filter(Boolean);

  const baseDetails = baseLines.join("\n");

  if (car.status === "Sold") {
    return `Hello VIP CARS,\n\nI noticed this vehicle is marked Sold. Please share similar available options.\n\n${baseDetails}\n\nThank you.`;
  }

  if (car.status === "Reserved") {
    return `Hello VIP CARS,\n\nI noticed this vehicle is marked Reserved. Please let me know if it becomes available or share similar options.\n\n${baseDetails}\n\nThank you.`;
  }

  if (car.status !== "Available") {
    return `Hello VIP CARS,\n\nI would like to check the current availability of this vehicle at your Coimbatore showroom.\n\n${baseDetails}\n\nThank you.`;
  }

  const trimmedTime = preferredTime.trim();
  const trimmedNote = extraNote.trim();
  const optionalLines = [
    trimmedTime ? `Preferred visit time: ${trimmedTime}` : null,
    trimmedNote ? `Note: ${trimmedNote}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const detailsBlock = optionalLines ? `${baseDetails}\n${optionalLines}` : baseDetails;

  return `Hello VIP CARS,\n\nI'm interested in this vehicle.\n\n${detailsBlock}\n\nI'd like to know more about this car and its availability.\n\nThank you.`;
}

export function useTestDrive(car) {
  const [testDriveOpen, setTestDriveOpen] = useState(false);
  const [preferredTime, setPreferredTime] = useState("");
  const [extraNote, setExtraNote] = useState("");

  const message = buildEnquiryMessage(car, preferredTime, extraNote);

  return {
    testDriveOpen,
    setTestDriveOpen,
    preferredTime,
    setPreferredTime,
    extraNote,
    setExtraNote,
    whatsappUrl: whatsappLink(message),
  };
}
