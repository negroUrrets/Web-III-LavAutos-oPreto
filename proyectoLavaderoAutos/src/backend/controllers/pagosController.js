const asyncHandler = require('../utils/asyncHandler');
const pagoService = require('../services/pagoService');

const create = asyncHandler(async (req, res) => {
  const data = await pagoService.create(req.body);
  res.status(201).json({ success: true, data });
});

const listFormasPago = asyncHandler(async (req, res) => {
  const data = await pagoService.listFormasPago();
  res.status(200).json({ success: true, data });
});

module.exports = { create, listFormasPago };
