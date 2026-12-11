type WordmarkProps = {
  className?: string;
  withRules?: boolean;
};

/** Logotipo tipográfico SAINT VALLE, com filetes opcionais. */
export default function Wordmark({ className = "", withRules = false }: WordmarkProps) {
  return (
    <span className={`wordmark inline-flex items-center gap-3 ${className}`} aria-label="SAINT VALLE">
      {withRules && <span aria-hidden className="hidden h-px w-10 bg-current opacity-30 sm:block" />}
      <span>Saint Valle</span>
      {withRules && <span aria-hidden className="hidden h-px w-10 bg-current opacity-30 sm:block" />}
    </span>
  );
}
