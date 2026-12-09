export default function PagoStatus({ pagado }) {
  return (
    <span
      role="status"
      className={`rounded-full px-3 py-1 text-xs font-bold text-white ${
        pagado ? 'bg-green-600' : 'bg-red-600'
      }`}
    >
      {pagado ? 'PAGADO' : 'IMPAGO'}
    </span>
  );
}
