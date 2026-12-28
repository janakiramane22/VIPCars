import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  DEFAULT_PUBLIC_SETTINGS,
  fetchPublicSettings,
  type PublicOperatingDay,
  type PublicShowroomSettings,
} from "../services/publicSettingsApi";
import { isPublicApiConfigured } from "../services/publicVehicleApi";

type PublicSettingsState = {
  settings: PublicShowroomSettings;
  isLoadedFromApi: boolean;
};

const PublicSettingsContext = createContext<PublicSettingsState>({
  settings: DEFAULT_PUBLIC_SETTINGS,
  isLoadedFromApi: false,
});

function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return hhmm;
  const paddedM = String(m).padStart(2, "0");
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${paddedM} ${period}`;
}

export function formatOperatingHoursSummary(days: PublicOperatingDay[]): string {
  const openDays = days.filter((d) => !d.isClosed && d.openTime && d.closeTime);
  if (openDays.length === 0) {
    return "Monday – Saturday, 9:30 AM – 7:30 PM";
  }
  const first = openDays[0];
  const last = openDays[openDays.length - 1];
  const sameHours = openDays.every(
    (d) => d.openTime === first.openTime && d.closeTime === first.closeTime,
  );
  if (sameHours && openDays.length === 6 && first.day === "Monday" && last.day === "Saturday") {
    return `Monday – Saturday, ${formatTime12h(first.openTime)} – ${formatTime12h(first.closeTime)}`;
  }
  return `${first.day} – ${last.day}, ${formatTime12h(first.openTime)} – ${formatTime12h(first.closeTime)}`;
}

export function PublicSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<PublicShowroomSettings>(DEFAULT_PUBLIC_SETTINGS);
  const [isLoadedFromApi, setIsLoadedFromApi] = useState(false);

  useEffect(() => {
    if (!isPublicApiConfigured) return;
    const controller = new AbortController();
    fetchPublicSettings(controller.signal)
      .then((loaded) => {
        setSettings(loaded);
        setIsLoadedFromApi(true);
      })
      .catch(() => {
        // Keep verified static fallback when settings endpoint is unavailable.
      });
    return () => controller.abort();
  }, []);

  const value = useMemo(
    () => ({ settings, isLoadedFromApi }),
    [settings, isLoadedFromApi],
  );

  return (
    <PublicSettingsContext.Provider value={value}>
      {children}
    </PublicSettingsContext.Provider>
  );
}

export function usePublicSettings(): PublicSettingsState {
  return useContext(PublicSettingsContext);
}
