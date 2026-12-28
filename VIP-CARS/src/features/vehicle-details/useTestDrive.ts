import { useState } from "react";
import { whatsappLink } from "../../utils/contact";
import type { CarListing } from "../../data/cars";

export function useTestDrive(car: CarListing) {
  const [testDriveOpen, setTestDriveOpen] = useState(false);
  const [preferredTime, setPreferredTime] = useState("");
  const [extraNote, setExtraNote] = useState("");

  const vehicleName = `${car.year} ${car.brand} ${car.model} ${car.variant}`;
  const baseDetails = [
    `Vehicle ID: ${car.id}`,
    `Vehicle: ${car.brand} ${car.model}`,
    `Year: ${car.year}`,
    `Colour: ${car.color}`,
  ].join("\n");

  const message =
    car.status === "Sold"
      ? `Hello VIP CARS,\n\nI noticed this vehicle is marked Sold. Please share similar available options.\n\n${baseDetails}\n\nThank you.`
      : car.status === "Reserved"
        ? `Hello VIP CARS,\n\nI noticed this vehicle is marked Reserved. Please let me know if it becomes available or share similar options.\n\n${baseDetails}\n\nThank you.`
        : `Hello VIP CARS,\n\nI'm interested in this vehicle.\n\n${baseDetails}${preferredTime ? `\nPreferred visit time: ${preferredTime}` : ""}${extraNote ? `\nNote: ${extraNote}` : ""}\n\nI'd like to know more about this car and its availability.\n\nThank you.`;

  return {
    testDriveOpen,
    setTestDriveOpen,
    preferredTime,
    setPreferredTime,
    extraNote,
    setExtraNote,
    vehicleName,
    whatsappUrl: whatsappLink(message),
  };
}
