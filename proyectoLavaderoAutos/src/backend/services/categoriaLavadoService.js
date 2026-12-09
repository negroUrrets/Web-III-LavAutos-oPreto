const { CategoriaLavado, PrecioCategoriaLavado } = require('../models');
const { createCrudService } = require('./crudService');
const { requireFields, assertExists } = require('../utils/validators');

async function validarPrecioCategoria(data) {
  if (data.codigoPrecioCategoriaLavado !== undefined) {
    await assertExists(
      PrecioCategoriaLavado,
      data.codigoPrecioCategoriaLavado,
      'El precio de la categoria no existe.',
    );
  }
}

const categoriaLavadoService = createCrudService({
  model: CategoriaLavado,
  name: 'Categoria de lavado',
  fields: ['descripcionLavado', 'codigoPrecioCategoriaLavado'],
  include: [{ model: PrecioCategoriaLavado, as: 'precioCategoria' }],
  validateCreate: async (payload) => {
    requireFields(payload, ['descripcionLavado', 'codigoPrecioCategoriaLavado']);
    await validarPrecioCategoria(payload);
  },
  validateUpdate: async (payload) => {
    await validarPrecioCategoria(payload);
  },
});

module.exports = categoriaLavadoService;
