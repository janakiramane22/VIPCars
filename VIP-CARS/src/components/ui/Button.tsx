import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from "react";
import styles from "./Button.module.css";

type Variant = "primary" | "secondary" | "ghost" | "whatsapp";

type CommonProps = {
  variant?: Variant;
  fullWidth?: boolean;
  loading?: boolean;
  children: ReactNode;
  className?: string;
};

type ButtonAsButton = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
    ref?: Ref<HTMLButtonElement>;
  };

type ButtonAsLink = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

export function Button(props: ButtonAsButton | ButtonAsLink) {
  const { variant = "primary", fullWidth, loading, children, className, ...rest } = props;
  const classes = [styles.btn, styles[variant], fullWidth && styles.fullWidth, className].filter(Boolean).join(" ");

  if ("href" in props && props.href !== undefined) {
    const linkRest = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a className={classes} aria-busy={loading || undefined} {...linkRest}>
        {loading ? "Loading…" : children}
      </a>
    );
  }

  const btnRest = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      type={btnRest.type ?? "button"}
      className={classes}
      disabled={btnRest.disabled || loading}
      aria-busy={loading || undefined}
      {...btnRest}
    >
      {loading ? "Loading…" : children}
    </button>
  );
}
