const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PrecioCategoriaLavado = sequelize.define(
  'PrecioCategoriaLavado',
  {
    codigoPrecioCategoriaLavado: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    precioCategoriaLavado: { type: DataTypes.BIGINT, allowNull: false },
  },
  { tableName: 'PrecioCategoriaLavado', timestamps: false },
);

module.exports = PrecioCategoriaLavado;
