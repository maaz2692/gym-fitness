const express = require('express');
const { asyncHandler } = require('../middleware/asyncHandler');
const { validateBody } = require('../utils/validate');
const { trainerCreate, trainerPatch } = require('../utils/schemas');
const ctrl = require('../controllers/trainers.controller');

const router = express.Router();

router.get('/', asyncHandler(ctrl.listTrainers));
router.get('/:id', asyncHandler(ctrl.getTrainer));
router.post('/', validateBody(trainerCreate), asyncHandler(ctrl.createTrainer));
router.patch('/:id', validateBody(trainerPatch), asyncHandler(ctrl.patchTrainer));
router.delete('/:id', asyncHandler(ctrl.deleteTrainer));

module.exports = router;
