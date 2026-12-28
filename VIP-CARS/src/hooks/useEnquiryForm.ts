import { useState, type ChangeEvent } from "react";

export type Errors<T> = Partial<Record<keyof T, string>>;
export type EnquiryStage = "edit" | "review" | "confirmed";

export function useEnquiryForm<T extends object>(initial: T) {
  const [form, setForm] = useState<T>(initial);
  const [errors, setErrors] = useState<Errors<T>>({});
  const [stage, setStage] = useState<EnquiryStage>("edit");

  function update<K extends keyof T>(key: K) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const target = event.target;
      const value = (
        target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target.value
      ) as T[K];
      setForm((previous) => ({ ...previous, [key]: value }));
      setErrors((previous) => {
        if (!previous[key]) return previous;
        const next = { ...previous };
        delete next[key];
        return next;
      });
    };
  }

  return { form, setForm, errors, setErrors, stage, setStage, update };
}
