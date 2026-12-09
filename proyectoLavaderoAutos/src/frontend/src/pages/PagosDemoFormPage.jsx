import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import StyledButton from '../components/pagos/StyledButton.jsx';
import {
  createPagoDemo,
  getPagoDemo,
  updatePagoDemo,
} from '../services/pagosDemoService.js';

const FORMAS_DEMO = ['Efectivo', 'Transferencia', 'Tarjeta'];

export default function PagosDemoFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [concepto, setConcepto] = useState('');
  const [importe, setImporte] = useState('');
  const [formaPago, setFormaPago] = useState(FORMAS_DEMO[0]);
  const [cargando, setCargando] = useState(Boolean(id));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) {
      return undefined;
    }
    let active = true;

    getPagoDemo(id)
      .then((registro) => {
        if (active) {
          setConcepto(registro.concepto);
          setImporte(String(registro.importe));
          setFormaPago(registro.formaPago);
        }
      })
      .catch((causa) => {
        if (active) {
          setError(causa.message || 'No se pudo cargar el registro.');
        }
      })
      .finally(() => {
        if (active) {
          setCargando(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const monto = Number(importe);
    if (!concepto.trim()) {
      setError('El concepto es obligatorio.');
      return;
    }
    if (!Number.isFinite(monto) || monto <= 0) {
      setError('El importe debe ser un número mayor que cero.');
      return;
    }
    if (!FORMAS_DEMO.includes(formaPago)) {
      setError('Seleccione una forma de pago válida.');
      return;
    }

    setGuardando(true);
    try {
      const datos = { concepto: concepto.trim(), importe: monto, formaPago };
      if (id) {
        await updatePagoDemo(id, { ...datos, id: Number(id) });
      } else {
        await createPagoDemo(datos);
      }
      navigate('/pagos/demo');
    } catch (causa) {
      setError(causa.message || 'No se pudo guardar el registro.');
    } finally {
      setGuardando(false);
    }
  }

  if (cargando) {
    return <p className="font-bold text-white">Cargando registro...</p>;
  }

  return (
    <section className="rounded-3xl border-2 border-blue-900 bg-white/10 p-6">
      <h1 className="text-xl font-extrabold text-white">
        {id ? 'Editar registro demo' : 'Nuevo registro demo'}
      </h1>

      <form
        onSubmit={handleSubmit}
        className="mt-5 rounded-2xl bg-[#8f8a8a] p-6"
        aria-label="Formulario demo"
      >
        <div className="grid gap-4 md:grid-cols-3">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-bold uppercase text-brand-navy">Concepto</span>
            <input
              aria-label="Concepto"
              value={concepto}
              onChange={(event) => setConcepto(event.target.value)}
              className="rounded-md bg-white px-2 py-1 text-sm font-bold text-brand-navy outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-bold uppercase text-brand-navy">Importe</span>
            <input
              aria-label="Importe"
              type="number"
              min="1"
              value={importe}
              onChange={(event) => setImporte(event.target.value)}
              className="rounded-md bg-white px-2 py-1 text-sm font-bold text-brand-navy outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-bold uppercase text-brand-navy">Forma Pago</span>
            <select
              aria-label="Forma Pago demo"
              value={formaPago}
              onChange={(event) => setFormaPago(event.target.value)}
              className="rounded-md bg-white px-2 py-1 text-sm font-bold text-brand-navy outline-none"
            >
              {FORMAS_DEMO.map((forma) => (
                <option key={forma} value={forma}>
                  {forma}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error ? (
          <p role="alert" className="mt-4 text-sm font-bold text-red-800">
            {error}
          </p>
        ) : null}

        <div className="mt-6 flex justify-center gap-4">
          <StyledButton type="submit" disabled={guardando}>
            {guardando ? 'Guardando...' : 'Guardar'}
          </StyledButton>
          <StyledButton
            type="button"
            $variant="secondary"
            onClick={() => navigate('/pagos/demo')}
          >
            Cancelar
          </StyledButton>
        </div>
      </form>
    </section>
  );
}
