interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  title?: string;
}

/** Interruptor en píldora (registro hero). Estado on = inversión de la pista. */
export function Toggle({
  checked,
  onChange,
  label,
  disabled = false,
  title,
}: ToggleProps) {
  return (
    <label
      className={`toggle relative inline-flex items-center gap-[10px] h-[36px] pl-[12px] pr-[14px] rounded-full bg-[var(--hero-cta-bg)] text-[13px] font-medium text-hero-text select-none cursor-pointer transition-colors duration-150 ease-in-out hover:bg-[var(--hero-cta-bg-hover)] max-[620px]:h-[44px] ${
        disabled ? 'opacity-35 cursor-not-allowed hover:bg-[var(--hero-cta-bg)]' : ''
      }`}
      title={title}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={disabled}
        className="absolute w-px h-px opacity-0"
      />
      <span
        className="toggle__track relative w-[30px] h-[16px] flex-none rounded-full bg-[var(--hero-cta-bg-hover)] transition-colors duration-150 ease-in-out"
        aria-hidden="true"
      >
        <span className="toggle__thumb absolute top-[3px] left-[3px] w-[10px] h-[10px] rounded-full bg-hero-muted transition-[left,background-color] duration-150 ease-in-out" />
      </span>
      <span className="whitespace-nowrap">{label}</span>
    </label>
  );
}
