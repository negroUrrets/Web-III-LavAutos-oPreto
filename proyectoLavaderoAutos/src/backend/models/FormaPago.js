const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const FormaPago = sequelize.define(
  'FormaPago',
  {
    codigoFormaPago: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    formaPago: { type: DataTypes.STRING(100), allowNull: false },
  },
  { tableName: 'FormaPago', timestamps: false },
);

module.exports = FormaPago;
