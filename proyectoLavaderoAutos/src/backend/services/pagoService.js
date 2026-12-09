const {
  sequelize,
  Pago,
  Lavado,
  EstadoLavado,
  FormaPago,
} = require('../models');
const { requireFields, assertExists } = require('../utils/validators');
const AppError = require('../utils/AppError');

function normalizar(texto) {
  return String(texto ?? '')
    .trim()
    .toLowerCase();
}

async function listFormasPago() {
  return FormaPago.findAll({ order: [['codigoFormaPago', 'ASC']] });
}

async function create(payload = {}) {
  requireFields(payload, ['codigoLavado', 'codigoFormaPago']);

  return sequelize.transaction(async (transaction) => {
    const lavado = await Lavado.findByPk(payload.codigoLavado, {
      include: [{ model: EstadoLavado, as: 'datosEstado' }],
      transaction,
    });

    if (!lavado) {
      throw new AppError('El lavado no existe.', 400);
    }

    if (normalizar(lavado.datosEstado?.descripcionEstado) !== 'entregado') {
      throw new AppError('Solo se puede cobrar un lavado entregado.', 409);
    }

    await assertExists(
      FormaPago,
      payload.codigoFormaPago,
      'La forma de pago no existe.',
      transaction,
    );

    const existente = await Pago.findOne({
      where: { codigoLavado: payload.codigoLavado },
      transaction,
    });

    if (existente) {
      throw new AppError('El lavado ya tiene un pago registrado.', 409);
    }

    const pago = await Pago.create(
      {
        codigoLavado: payload.codigoLavado,
        codigoFormaPago: payload.codigoFormaPago,
        fechaCobroLavado: new Date(),
      },
      { transaction },
    );

    return Pago.findByPk(pago.codigoPago, {
      include: [{ model: FormaPago, as: 'formaPago' }],
      transaction,
    });
  });
}

module.exports = { create, listFormasPago };
