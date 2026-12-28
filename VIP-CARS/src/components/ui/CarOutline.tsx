type Props = {
  className?: string;
};

export function CarOutline({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 64 32" fill="none" aria-hidden="true">
      <path
        d="M8 21h48M11 21l3.5-8.5A3 3 0 0117.3 11h23.4a3 3 0 012.7 1.7L47 17l7.2 1.2a2.5 2.5 0 012.1 2.5V23a1.5 1.5 0 01-1.5 1.5H52M14 24.5H10A1.5 1.5 0 018.5 23v-2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="19" cy="24.5" r="3.5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="46" cy="24.5" r="3.5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
