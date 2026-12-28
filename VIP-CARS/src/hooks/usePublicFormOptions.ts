import { useCallback, useEffect, useState } from "react";
import {
  FALLBACK_PUBLIC_FORM_OPTIONS,
  fetchPublicFormOptions,
  type PublicFormOptionsResponse,
} from "../services/publicFormOptionsApi";
import { isPublicApiConfigured } from "../services/publicVehicleApi";

let cachedFormOptions: PublicFormOptionsResponse | null = null;
let cachedError: string | null = null;
let inFlightPromise: Promise<PublicFormOptionsResponse | null> | null = null;

function loadSharedFormOptions(force = false): Promise<PublicFormOptionsResponse | null> {
  if (!isPublicApiConfigured) {
    return Promise.resolve(null);
  }
  if (!force && cachedFormOptions) {
    return Promise.resolve(cachedFormOptions);
  }
  if (!force && inFlightPromise) {
    return inFlightPromise;
  }

  inFlightPromise = fetchPublicFormOptions()
    .then((data) => {
      if (data) {
        cachedFormOptions = data;
        cachedError = null;
      }
      return data;
    })
    .catch((err: unknown) => {
      cachedError =
        err instanceof Error ? err.message : "Unable to load form options right now.";
      throw err;
    })
    .finally(() => {
      inFlightPromise = null;
    });

  return inFlightPromise;
}

export function usePublicFormOptions() {
  const [formOptions, setFormOptions] = useState<PublicFormOptionsResponse>(
    () => cachedFormOptions ?? FALLBACK_PUBLIC_FORM_OPTIONS,
  );
  const [isLoading, setIsLoading] = useState<boolean>(
    () => isPublicApiConfigured && !cachedFormOptions,
  );
  const [error, setError] = useState<string | null>(() => cachedError);
  const [isUsingFallback, setIsUsingFallback] = useState<boolean>(
    () => !isPublicApiConfigured || !cachedFormOptions,
  );

  const loadOptions = useCallback((force = false) => {
    if (!isPublicApiConfigured) {
      setFormOptions(FALLBACK_PUBLIC_FORM_OPTIONS);
      setIsLoading(false);
      setError(null);
      setIsUsingFallback(true);
      return;
    }

    if (!force && cachedFormOptions) {
      setFormOptions(cachedFormOptions);
      setIsLoading(false);
      setError(null);
      setIsUsingFallback(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    loadSharedFormOptions(force)
      .then((data) => {
        if (cancelled) return;
        if (data) {
          setFormOptions(data);
          setError(null);
          setIsUsingFallback(false);
        } else {
          setFormOptions(FALLBACK_PUBLIC_FORM_OPTIONS);
          setIsUsingFallback(true);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setFormOptions(FALLBACK_PUBLIC_FORM_OPTIONS);
        setError(
          err instanceof Error ? err.message : "Unable to load form options right now.",
        );
        setIsUsingFallback(true);
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return loadOptions(false);
  }, [loadOptions]);

  const refresh = useCallback(() => {
    loadOptions(true);
  }, [loadOptions]);

  return {
    formOptions,
    isLoading,
    error,
    isUsingFallback,
    refresh,
  };
}
