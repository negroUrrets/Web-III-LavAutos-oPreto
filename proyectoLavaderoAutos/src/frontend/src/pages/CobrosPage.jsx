import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import ConfirmPopup from '../components/ConfirmPopup.jsx';
import CobroField from '../components/pagos/CobroField.jsx';
import FormaPagoSelect from '../components/pagos/FormaPagoSelect.jsx';
import PagoStatus from '../components/pagos/PagoStatus.jsx';
import StyledButton from '../components/pagos/StyledButton.jsx';
import { createPago, listFormasPago } from '../services/cobrosService.js';
import { getLavado } from '../services/lavadoService.js';

function formatoPrecio(valor) {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) {
    return '';
  }
  return numero.toLocaleString('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  });
}

export default function CobrosPage() {
  const { codigoLavado } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [lavado, setLavado] = useState(null);
  const [formasPago, setFormasPago] = useState([]);
  const [forma, setForma] = useState('');
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  const origen = location.state?.from || '/dashboard';

  useEffect(() => {
    let active = true;

    Promise.all([getLavado(codigoLavado), listFormasPago()])
      .then(([datosLavado, formas]) => {
        if (!active) {
          return;
        }
        if (!datosLavado) {
          setError('No se encontró el lavado seleccionado.');
          return;
        }
        setLavado(datosLavado);
        setFormasPago(formas);
      })
      .catch((causa) => {
        if (active) {
          setError(causa.message || 'No se pudieron cargar los datos del cobro.');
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
  }, [codigoLavado]);

  function volver() {
    navigate(origen);
  }

  function handleSubmit(event) {
    event.preventDefault();
    setWarning('');

    if (!forma) {
      setWarning('Seleccione una forma de pago.');
      return;
    }

    setShowConfirm(true);
  }

  async function handleConfirm() {
    setEnviando(true);
    setWarning('');

    try {
      await createPago({
        codigoLavado: lavado.codigoLavado,
        codigoFormaPago: forma,
      });
      setShowConfirm(false);
      navigate(origen, { replace: true });
    } catch (causa) {
      setShowConfirm(false);
      setWarning(causa.message || 'No se pudo registrar el cobro.');
    } finally {
      setEnviando(false);
    }
  }

  if (cargando) {
    return (
      <div className="rounded-3xl bg-white/20 p-8 text-center text-lg font-bold text-white">
        Cargando cobro...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl bg-white/20 p-8 text-center">
        <p role="alert" className="font-bold text-white">
          {error}
        </p>
        <div className="mt-5">
          <StyledButton type="button" $variant="secondary" onClick={volver}>
            ← Volver
          </StyledButton>
        </div>
      </div>
    );
  }

  const categoria = lavado?.categoria;
  const precio = categoria?.precioCategoria?.precioCategoriaLavado;
  const pagado = Boolean(lavado?.pago);
  const precioTexto = precio == null ? 'Sin precio' : formatoPrecio(precio);

  return (
    <section className="rounded-3xl border-2 border-blue-900 bg-white/10 p-6">
      <h1 className="inline-block rounded-2xl bg-brand-navy px-8 py-3 text-sm font-bold text-white">
        COBROS
      </h1>

      <form
        onSubmit={handleSubmit}
        className="mt-5 rounded-2xl bg-[#8f8a8a] p-6"
        aria-label="Formulario de cobro"
      >
        <div className="flex flex-wrap items-end gap-5">
          <CobroField label="N° Lavado" value={lavado?.codigoLavado} />
          <CobroField label="Patente" value={lavado?.vehiculo?.patenteVehi} />
          <CobroField label="Lavado" value={categoria?.descripcionLavado} />
          <CobroField label="Forma Pago">
            {pagado ? (
              <input
                readOnly
                aria-label="Forma Pago"
                value={lavado?.pago?.formaPago?.formaPago ?? ''}
                className="rounded-md bg-brand-pink px-2 py-1 text-sm font-bold text-brand-navy outline-none"
              />
            ) : (
              <FormaPagoSelect
                formasPago={formasPago}
                value={forma}
                onChange={setForma}
                disabled={enviando}
              />
            )}
          </CobroField>
          <CobroField label="Precio" value={precioTexto} />
        </div>

        {warning ? (
          <p role="alert" className="mt-4 text-sm font-bold text-red-800">
            {warning}
          </p>
        ) : null}

        {!precio && !pagado ? (
          <p role="alert" className="mt-4 text-sm font-bold text-red-800">
            La categoría del lavado no tiene precio.
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          {pagado ? (
            <PagoStatus pagado />
          ) : (
            <StyledButton
              type="submit"
              $variant="primary"
              disabled={enviando || precio == null}
            >
              COBRAR
            </StyledButton>
          )}
        </div>
      </form>

      <div className="mt-6 flex justify-center">
        <StyledButton type="button" $variant="secondary" onClick={volver}>
          ← Volver
        </StyledButton>
      </div>

      {showConfirm ? (
        <ConfirmPopup
          message="Seguro que desea registrar el cobro?"
          onConfirm={handleConfirm}
          onCancel={() => setShowConfirm(false)}
        />
      ) : null}
    </section>
  );
}
