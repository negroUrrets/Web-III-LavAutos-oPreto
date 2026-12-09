process.env.DB_NAME = 'DataBaseLavaderoDemo';

const { Op } = require('sequelize');

const {
  sequelize,
  Persona,
  Cliente,
  Vehiculo,
  Lavado,
  DetalleUtileria,
  CategoriaLavado,
  EstadoLavado,
  Utileria,
  Pago,
  Login,
  Usuario,
} = require('../models');
const { ensureDefaultAdmin } = require('../services/adminService');
const { ensureLavadoCatalogs } = require('../services/catalogSeedService');

const DEMO_DNIS = [30000001, 30000002, 30000003, 30000004, 30000005];

async function limpiarDemo() {
  const personas = await Persona.findAll({
    where: { dni: { [Op.in]: DEMO_DNIS } },
  });
  const personaIds = personas.map((persona) => persona.codigoPersona);

  if (personaIds.length === 0) {
    return;
  }

  const vehiculos = await Vehiculo.findAll({
    where: { cliente: { [Op.in]: personaIds } },
  });
  const vehiculoIds = vehiculos.map((vehiculo) => vehiculo.codigoVehi);

  if (vehiculoIds.length > 0) {
    const lavados = await Lavado.findAll({
      where: { vehi: { [Op.in]: vehiculoIds } },
      attributes: ['codigoLavado'],
    });
    const lavadoIds = lavados.map((lavado) => lavado.codigoLavado);
    if (lavadoIds.length > 0) {
      await Pago.destroy({ where: { codigoLavado: { [Op.in]: lavadoIds } } });
    }
    await Lavado.destroy({ where: { vehi: { [Op.in]: vehiculoIds } } });
    await Vehiculo.destroy({ where: { codigoVehi: { [Op.in]: vehiculoIds } } });
  }

  await Cliente.destroy({ where: { codigoPersona: { [Op.in]: personaIds } } });
  await Persona.destroy({ where: { codigoPersona: { [Op.in]: personaIds } } });
}

async function crearPersonaCliente({ dni, nombre, apellido, celular, email }) {
  const persona = await Persona.create({ dni, nombre, apellido, celular, email });
  await Cliente.create({ codigoPersona: persona.codigoPersona, estadoCliente: true });
  return persona.codigoPersona;
}

async function crearVehiculo({ patente, cliente, modeloVehi }) {
  return Vehiculo.create({
    patenteVehi: patente,
    estadoVehi: true,
    cliente,
    modeloVehi,
  });
}

async function crearLavado({ estado, vehi, categoriaLavado, login, detalles, utilerias }) {
  const lavado = await Lavado.create({
    estado,
    vehi,
    categoriaLavado,
    login,
    detallesLavado: detalles,
  });

  for (const codigoUtileria of utilerias) {
    await DetalleUtileria.create({
      codigoLavado: lavado.codigoLavado,
      codigoUtileria,
    });
  }

  return lavado;
}

async function main() {
  await sequelize.authenticate();
  await limpiarDemo();

  const { codigoUsuario } = await ensureDefaultAdmin();
  await ensureLavadoCatalogs();
  const usuario = await Usuario.findByPk(codigoUsuario);
  let login = await Login.findOne({ where: { usuario: usuario.codigoUsuario } });
  if (!login) {
    login = await Login.create({ usuario: usuario.codigoUsuario });
  }

  const estados = Object.fromEntries(
    (await EstadoLavado.findAll()).map((estado) => [estado.descripcionEstado, estado.codigoEstado]),
  );
  const categorias = Object.fromEntries(
    (await CategoriaLavado.findAll()).map((categoria) => [
      categoria.descripcionLavado,
      categoria.codigoCategoriaLavado,
    ]),
  );
  const utilerias = Object.fromEntries(
    (await Utileria.findAll()).map((utileria) => [
      utileria.descripcionUtileria,
      utileria.codigoUtileria,
    ]),
  );

  const cliente1 = await crearPersonaCliente({
    dni: DEMO_DNIS[0],
    nombre: 'Cliente',
    apellido: 'Demo Uno',
    celular: 300000001,
    email: 'demo.uno@example.test',
  });
  const cliente2 = await crearPersonaCliente({
    dni: DEMO_DNIS[1],
    nombre: 'Cliente',
    apellido: 'Demo Dos',
    celular: 300000002,
    email: 'demo.dos@example.test',
  });
  const cliente3 = await crearPersonaCliente({
    dni: DEMO_DNIS[2],
    nombre: 'Cliente',
    apellido: 'Demo Tres',
    celular: 300000003,
    email: 'demo.tres@example.test',
  });
  const cliente4 = await crearPersonaCliente({
    dni: DEMO_DNIS[3],
    nombre: 'Cliente',
    apellido: 'Demo Cuatro',
    celular: 300000004,
    email: 'demo.cuatro@example.test',
  });

  const vehiculo1 = await crearVehiculo({ patente: 'DE-100-AA', cliente: cliente1, modeloVehi: 51 });
  const vehiculo2 = await crearVehiculo({ patente: 'DE-200-BB', cliente: cliente2, modeloVehi: 47 });
  const vehiculo3 = await crearVehiculo({ patente: 'DE-300-CC', cliente: cliente3, modeloVehi: 49 });
  const vehiculo4 = await crearVehiculo({ patente: 'DE-400-DD', cliente: cliente4, modeloVehi: 43 });

  const enEspera = await crearLavado({
    estado: estados['En Espera'],
    vehi: vehiculo1.codigoVehi,
    categoriaLavado: categorias.Completo,
    login: login.codigoLogin,
    detalles: 'Lavado de demostracion en espera',
    utilerias: [utilerias.Balizas, utilerias.Matafuegos],
  });

  await crearLavado({
    estado: estados.Lavando,
    vehi: vehiculo2.codigoVehi,
    categoriaLavado: categorias.Premium,
    login: login.codigoLogin,
    detalles: 'Lavado de demostracion en proceso',
    utilerias: [utilerias.Auxilio],
  });

  await crearLavado({
    estado: estados.Terminado,
    vehi: vehiculo3.codigoVehi,
    categoriaLavado: categorias.Basico,
    login: login.codigoLogin,
    detalles: 'Lavado de demostracion terminado',
    utilerias: [utilerias.Balizas],
  });

  const entregado = await crearLavado({
    estado: estados.Entregado,
    vehi: vehiculo4.codigoVehi,
    categoriaLavado: categorias.Completo,
    login: login.codigoLogin,
    detalles: 'Lavado de demostracion entregado',
    utilerias: [utilerias.Auxilio, utilerias.Matafuegos],
  });

  const fechaEntregado = new Date('2026-10-15T10:00:00');
  await Lavado.update(
    {
      fechaHoraLavado: fechaEntregado,
      fechaHoraLavadoTerminado: fechaEntregado,
    },
    { where: { codigoLavado: entregado.codigoLavado } },
  );

  console.log('Datos demo creados: 4 clientes, 4 vehiculos, 4 lavados.');
  console.log(`Lavado en espera: ${enEspera.codigoLavado}`);
  await sequelize.close();
}

main().catch((error) => {
  console.error('Error al preparar los datos demo:', error.message);
  process.exit(1);
});
