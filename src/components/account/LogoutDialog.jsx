import { useEffect, useId, useRef } from "react";
import { Button } from "../ui/Button";
import styles from "./LogoutDialog.module.css";

export function LogoutDialog({ isOpen, onClose, onConfirm, loading = false, error = "" }) {
  const titleId = useId();
  const descId = useId();
  const dialogRef = useRef(null);
  const cancelBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    previousFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancelBtnRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        if (!loading) {
          event.preventDefault();
          onClose?.();
        }
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusables = Array.from(
        dialogRef.current.querySelectorAll("button:not([disabled]), a[href]")
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === "function") {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, loading, onClose]);

  if (!isOpen) {
    return null;
  }

  const canConfirmLogout = typeof onConfirm === "function" && !loading;

  return (
    <div
      className={styles.backdrop}
      onClick={() => {
        if (!loading) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id={titleId} className={styles.title}>
          Confirm Logout
        </h2>
        <p id={descId} className={styles.message}>
          Are you sure you want to log out of your account?
        </p>

        {!onConfirm && (
          <p className={styles.notice} role="status">
            Logout is disabled until backend session management is connected.
          </p>
        )}

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <div className={styles.actions}>
          <Button
            ref={cancelBtnRef}
            type="button"
            variant="secondary"
            disabled={loading}
            onClick={() => onClose?.()}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            disabled={!canConfirmLogout}
            onClick={() => {
              if (canConfirmLogout) {
                onConfirm();
              }
            }}
          >
            {loading ? "Logging out..." : "Logout"}
          </Button>
        </div>
      </div>
    </div>
  );
}
