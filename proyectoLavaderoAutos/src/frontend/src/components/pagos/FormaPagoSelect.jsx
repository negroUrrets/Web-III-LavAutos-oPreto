export default function FormaPagoSelect({ formasPago = [], value, onChange, disabled = false }) {
  return (
    <select
      aria-label="Forma Pago"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
      className="rounded-md bg-white px-2 py-1 text-sm font-bold text-brand-navy outline-none"
    >
      <option value="">Seleccione...</option>
      {formasPago.map((forma) => (
        <option key={forma.codigoFormaPago} value={String(forma.codigoFormaPago)}>
          {forma.formaPago}
        </option>
      ))}
    </select>
  );
}
