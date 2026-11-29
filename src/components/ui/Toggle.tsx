interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  title?: string;
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled = false,
  title,
}: ToggleProps) {
  return (
    <label
      className={`toggle relative inline-flex items-center gap-2 px-[8px] py-[6px] border border-line bg-[#0b0b0b] font-mono text-[10px] tracking-[0.04em] uppercase select-none cursor-pointer transition-[border-color] duration-[0.14s] ease-in-out hover:border-[#555] ${
        disabled ? 'opacity-35 cursor-not-allowed' : ''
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
        className="toggle__track relative w-[30px] h-[16px] flex-none border border-[#3a3a3a] bg-[#050505] transition-[background-color,border-color] duration-[0.14s] ease-in-out"
        aria-hidden="true"
      >
        <span className="toggle__thumb absolute top-[2px] left-[2px] w-[10px] h-[10px] bg-[#777] transition-[left,background-color] duration-[0.14s] ease-in-out" />
      </span>
      <span className="whitespace-nowrap">{label}</span>
    </label>
  );
}
