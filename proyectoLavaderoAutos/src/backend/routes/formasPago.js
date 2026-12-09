const { Router } = require('express');
const pagosController = require('../controllers/pagosController');

const router = Router();

router.get('/', pagosController.listFormasPago);

module.exports = router;
