const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Pago = sequelize.define(
  'Pago',
  {
    codigoPago: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    codigoLavado: { type: DataTypes.BIGINT, allowNull: false },
    codigoFormaPago: { type: DataTypes.BIGINT, allowNull: false },
    fechaCobroLavado: { type: DataTypes.DATE, allowNull: false },
  },
  { tableName: 'Pago', timestamps: false },
);

module.exports = Pago;
