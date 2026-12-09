const request = require('supertest');
const app = require('../app');
const {
  sequelize,
  Vehiculo,
  Lavado,
  EstadoLavado,
  FormaPago,
  Pago,
} = require('../models');
const { ensureLavadoCatalogs } = require('../services/catalogSeedService');
const { createBaseFixtures, removeBaseFixtures } = require('./helpers/fixtures');
const { loginAgent, removeTestUser } = require('./helpers/auth');

let ids;
let agent;
let authUser;
let vehiculoId;
let estadoEntregadoId;
let estadoEnEsperaId;
let formaPagoId;
const createdLavados = [];

async function crearLavado(estado) {
  const lavado = await Lavado.create({
    estado,
    vehi: vehiculoId,
    categoriaLavado: ids.categoriaLavadoId,
    login: ids.loginId,
  });
  createdLavados.push(lavado.codigoLavado);
  return lavado;
}

beforeAll(async () => {
  await sequelize.authenticate();
  ids = await createBaseFixtures();
  await ensureLavadoCatalogs();

  estadoEntregadoId = (
    await EstadoLavado.findOne({ where: { descripcionEstado: 'Entregado' } })
  ).codigoEstado;
  estadoEnEsperaId = (
    await EstadoLavado.findOne({ where: { descripcionEstado: 'En Espera' } })
  ).codigoEstado;
  formaPagoId = (
    await FormaPago.findOne({ where: { formaPago: 'Efectivo' } })
  ).codigoFormaPago;

  const vehiculo = await Vehiculo.create({
    patenteVehi: `PG${String(Date.now()).slice(-6)}`,
    estadoVehi: true,
    cliente: ids.clienteId,
    modeloVehi: ids.modeloVehiculoId,
  });
  vehiculoId = vehiculo.codigoVehi;
  ({ agent, user: authUser } = await loginAgent(app));
});

afterEach(async () => {
  while (createdLavados.length) {
    const id = createdLavados.pop();
    await Pago.destroy({ where: { codigoLavado: id } });
    await Lavado.destroy({ where: { codigoLavado: id } });
  }
});

afterAll(async () => {
  await Vehiculo.destroy({ where: { codigoVehi: vehiculoId } });
  await removeTestUser(authUser);
  await removeBaseFixtures(ids);
  await sequelize.close();
});

describe('formas de pago y registros de pago', () => {
  test('GET /api/formas-pago devuelve el catalogo (200)', async () => {
    const res = await agent.get('/api/formas-pago');

    expect(res.status).toBe(200);
    expect(res.body.data.map((forma) => forma.formaPago)).toEqual(
      expect.arrayContaining(['Efectivo', 'Transferencia', 'Tarjeta']),
    );
  });

  test('GET /api/formas-pago requiere sesion (401)', async () => {
    const res = await request(app).get('/api/formas-pago');

    expect(res.status).toBe(401);
  });

  test('POST /api/pagos registra un cobro y genera fechaCobroLavado (201)', async () => {
    const lavado = await crearLavado(estadoEntregadoId);
    const antes = new Date();

    const res = await agent.post('/api/pagos').send({
      codigoLavado: lavado.codigoLavado,
      codigoFormaPago: formaPagoId,
      fechaCobroLavado: '2000-01-01T00:00:00.000Z',
    });

    expect(res.status).toBe(201);
    expect(res.body.data.codigoPago).toBeDefined();
    expect(res.body.data.codigoLavado).toBe(String(lavado.codigoLavado));
    expect(res.body.data.codigoFormaPago).toBe(String(formaPagoId));
    expect(new Date(res.body.data.fechaCobroLavado).getTime()).toBeGreaterThanOrEqual(
      antes.getTime() - 1000,
    );
    expect(res.body.data.fechaCobroLavado).not.toBe('2000-01-01T00:00:00.000Z');
  });

  test('un lavado no puede tener dos pagos (409)', async () => {
    const lavado = await crearLavado(estadoEntregadoId);

    const primero = await agent.post('/api/pagos').send({
      codigoLavado: lavado.codigoLavado,
      codigoFormaPago: formaPagoId,
    });
    const segundo = await agent.post('/api/pagos').send({
      codigoLavado: lavado.codigoLavado,
      codigoFormaPago: formaPagoId,
    });

    expect(primero.status).toBe(201);
    expect(segundo.status).toBe(409);
    expect(await Pago.count({ where: { codigoLavado: lavado.codigoLavado } })).toBe(1);
  });

  test('no permite cobrar un lavado no entregado (409)', async () => {
    const lavado = await crearLavado(estadoEnEsperaId);

    const res = await agent.post('/api/pagos').send({
      codigoLavado: lavado.codigoLavado,
      codigoFormaPago: formaPagoId,
    });

    expect(res.status).toBe(409);
    expect(await Pago.findOne({ where: { codigoLavado: lavado.codigoLavado } })).toBeNull();
  });

  test('rechaza lavado, forma de pago o campos inexistentes (400)', async () => {
    const lavado = await crearLavado(estadoEntregadoId);

    const inexistente = await agent.post('/api/pagos').send({
      codigoLavado: 999999999,
      codigoFormaPago: formaPagoId,
    });
    const formaInexistente = await agent.post('/api/pagos').send({
      codigoLavado: lavado.codigoLavado,
      codigoFormaPago: 999999999,
    });
    const incompleto = await agent.post('/api/pagos').send({ codigoLavado: lavado.codigoLavado });

    expect(inexistente.status).toBe(400);
    expect(formaInexistente.status).toBe(400);
    expect(incompleto.status).toBe(400);
  });

  test('GET /api/lavados incluye pago y precio de la categoria', async () => {
    const lavado = await crearLavado(estadoEntregadoId);
    await agent.post('/api/pagos').send({
      codigoLavado: lavado.codigoLavado,
      codigoFormaPago: formaPagoId,
    });

    const detalle = await agent.get(`/api/lavados/${lavado.codigoLavado}`);
    const lista = await agent.get(`/api/lavados?vehi=${vehiculoId}`);

    expect(detalle.status).toBe(200);
    expect(detalle.body.data.pago).not.toBeNull();
    expect(detalle.body.data.pago.codigoLavado).toBe(String(lavado.codigoLavado));
    expect(detalle.body.data.categoria.precioCategoria.precioCategoriaLavado).toBe('20000');
    expect(detalle.body.data.cliente).toBeUndefined();

    const encontrado = lista.body.data.find(
      (item) => String(item.codigoLavado) === String(lavado.codigoLavado),
    );
    expect(encontrado.pago).not.toBeNull();
  });

  test('GET /api/categorias-lavado incluye el precio de la categoria', async () => {
    const res = await agent.get('/api/categorias-lavado');

    expect(res.status).toBe(200);
    const encontrada = res.body.data.find(
      (categoria) => String(categoria.codigoCategoriaLavado) === String(ids.categoriaLavadoId),
    );
    expect(encontrada.precioCategoria.precioCategoriaLavado).toBe('20000');
  });

  test('el modelo Pago no expone una asociacion directa a Cliente', () => {
    const targets = Object.values(Pago.associations).map((assoc) => assoc.target.name);
    expect(targets).not.toContain('Cliente');
  });
});
