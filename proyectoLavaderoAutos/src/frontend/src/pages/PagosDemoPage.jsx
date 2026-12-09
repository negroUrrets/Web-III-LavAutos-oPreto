import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmPopup from '../components/ConfirmPopup.jsx';
import StyledButton from '../components/pagos/StyledButton.jsx';
import { deletePagoDemo, listPagosDemo } from '../services/pagosDemoService.js';

export default function PagosDemoPage() {
  const [registros, setRegistros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [porEliminar, setPorEliminar] = useState(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      setRegistros(await listPagosDemo());
    } catch (causa) {
      setError(causa.message || 'No se pudo cargar el demo de pagos.');
      setRegistros([]);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function eliminar() {
    if (!porEliminar) {
      return;
    }
    try {
      await deletePagoDemo(porEliminar.id);
      setPorEliminar(null);
      await cargar();
    } catch (causa) {
      setPorEliminar(null);
      setError(causa.message || 'No se pudo eliminar el registro.');
    }
  }

  return (
    <section className="rounded-3xl border-2 border-blue-900 bg-white/10 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-extrabold text-white">Demo Pagos</h1>
        <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white">
          json-server
        </span>
        <Link
          to="/pagos/demo/nuevo"
          className="ml-auto rounded-full bg-brand-green px-4 py-2 text-sm font-bold text-white"
        >
          Nuevo registro
        </Link>
      </div>

      <p className="mt-2 text-sm text-white/80">
        Datos ficticios para la checklist. No usan SQL Server ni el cobro real.
      </p>

      {cargando ? <p className="mt-6 font-bold text-white">Cargando demo...</p> : null}
      {error ? (
        <p role="alert" className="mt-6 rounded-xl bg-red-700 px-4 py-2 font-bold text-white">
          {error}
        </p>
      ) : null}

      {!cargando && !error && registros.length === 0 ? (
        <p className="mt-6 font-bold text-white">No hay registros en el demo.</p>
      ) : null}

      <ul className="mt-5 space-y-3" aria-label="Registros del demo">
        {registros.map((registro) => (
          <li
            key={registro.id}
            className="flex flex-wrap items-center gap-4 rounded-2xl bg-[#8f8a8a] p-4 text-brand-navy"
          >
            <span className="min-w-40 font-bold">{registro.concepto}</span>
            <span>{registro.formaPago}</span>
            <span className="font-bold">${registro.importe}</span>
            <div className="ml-auto flex gap-2">
              <Link
                to={`/pagos/demo/${registro.id}`}
                className="rounded-full bg-brand-navy px-3 py-1 text-sm font-bold text-white"
              >
                Editar
              </Link>
              <StyledButton
                type="button"
                $variant="danger"
                onClick={() => setPorEliminar(registro)}
              >
                Eliminar
              </StyledButton>
            </div>
          </li>
        ))}
      </ul>

      {porEliminar ? (
        <ConfirmPopup
          title="!!! AVISO !!!"
          message={`Seguro que desea eliminar el registro ${porEliminar.concepto}?`}
          onConfirm={eliminar}
          onCancel={() => setPorEliminar(null)}
        />
      ) : null}
    </section>
  );
}
