export default function CobroField({ label, value, children }) {
  return (
    <label className="flex min-w-24 flex-col gap-1">
      <span className="text-xs font-bold uppercase text-brand-navy">{label}</span>
      {children ?? (
        <input
          readOnly
          aria-label={label}
          value={value ?? ''}
          className="rounded-md bg-brand-pink px-2 py-1 text-sm font-bold text-brand-navy outline-none"
        />
      )}
    </label>
  );
}
