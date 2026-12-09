const {
  sequelize,
  CategoriaLavado,
  EstadoLavado,
  Utileria,
  PrecioCategoriaLavado,
  FormaPago,
} = require('../models');
const {
  ensureLavadoCatalogs,
  CATEGORIAS,
  PRECIOS_CATEGORIA,
  ESTADOS,
  UTILERIAS,
  FORMAS_PAGO,
} = require('../services/catalogSeedService');

beforeAll(async () => {
  await sequelize.authenticate();
});

afterAll(async () => {
  await sequelize.close();
});

describe('seed de catalogos de lavado', () => {
  test('crea los catalogos base si faltan', async () => {
    await ensureLavadoCatalogs();

    expect(await CategoriaLavado.count()).toBeGreaterThanOrEqual(CATEGORIAS.length);
    expect(await EstadoLavado.count()).toBeGreaterThanOrEqual(ESTADOS.length);
    expect(await Utileria.count()).toBeGreaterThanOrEqual(UTILERIAS.length);
    expect(await PrecioCategoriaLavado.count()).toBeGreaterThanOrEqual(PRECIOS_CATEGORIA.length);
    expect(await FormaPago.count()).toBeGreaterThanOrEqual(FORMAS_PAGO.length);
    expect(
      await CategoriaLavado.count({ where: { codigoPrecioCategoriaLavado: null } }),
    ).toBe(0);
  });

  test('es idempotente', async () => {
    const created = await ensureLavadoCatalogs();

    expect(created).toBe(0);
  });
});
