const { Router } = require('express');
const pagosController = require('../controllers/pagosController');

const router = Router();

router.post('/', pagosController.create);

module.exports = router;
