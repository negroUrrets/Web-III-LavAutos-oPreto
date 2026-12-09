const {
  CategoriaLavado,
  EstadoLavado,
  Utileria,
  PrecioCategoriaLavado,
  FormaPago,
} = require('../models');

const CATEGORIAS = ['Basico', 'Completo', 'Premium'];
const PRECIOS_CATEGORIA = [
  { descripcionLavado: 'Basico', precioCategoriaLavado: 20000 },
  { descripcionLavado: 'Completo', precioCategoriaLavado: 30000 },
  { descripcionLavado: 'Premium', precioCategoriaLavado: 40000 },
];
const ESTADOS = ['En Espera', 'Lavando', 'Terminado', 'Entregado'];
const UTILERIAS = ['Auxilio', 'Balizas', 'Matafuegos'];
const FORMAS_PAGO = ['Efectivo', 'Transferencia', 'Tarjeta'];

async function ensureRow(model, where, defaults) {
  const existing = await model.findOne({ where });
  if (existing) {
    return false;
  }
  await model.create({ ...where, ...defaults });
  return true;
}

async function ensurePrecio(precioCategoriaLavado) {
  const existing = await PrecioCategoriaLavado.findOne({
    where: { precioCategoriaLavado },
  });
  if (existing) {
    return existing;
  }
  return PrecioCategoriaLavado.create({ precioCategoriaLavado });
}

async function ensureCategoria(descripcionLavado, precioCategoriaLavado) {
  const existing = await CategoriaLavado.findOne({ where: { descripcionLavado } });
  if (!existing) {
    await CategoriaLavado.create({
      descripcionLavado,
      codigoPrecioCategoriaLavado: precioCategoriaLavado.codigoPrecioCategoriaLavado,
    });
    return 1;
  }
  if (!existing.codigoPrecioCategoriaLavado) {
    await existing.update({
      codigoPrecioCategoriaLavado: precioCategoriaLavado.codigoPrecioCategoriaLavado,
    });
    return 1;
  }
  return 0;
}

async function ensureLavadoCatalogs() {
  let created = 0;

  for (const { descripcionLavado, precioCategoriaLavado } of PRECIOS_CATEGORIA) {
    const precio = await ensurePrecio(precioCategoriaLavado);
    created += await ensureCategoria(descripcionLavado, precio);
  }

  for (const descripcionEstado of ESTADOS) {
    if (await ensureRow(EstadoLavado, { descripcionEstado }, { estadoLavado: true })) {
      created += 1;
    }
  }

  for (const descripcionUtileria of UTILERIAS) {
    if (await ensureRow(Utileria, { descripcionUtileria }, { estadoUtileria: false })) {
      created += 1;
    }
  }

  for (const formaPago of FORMAS_PAGO) {
    if (await ensureRow(FormaPago, { formaPago })) {
      created += 1;
    }
  }

  return created;
}

module.exports = {
  ensureLavadoCatalogs,
  CATEGORIAS,
  PRECIOS_CATEGORIA,
  ESTADOS,
  UTILERIAS,
  FORMAS_PAGO,
};
