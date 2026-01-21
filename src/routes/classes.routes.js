const express = require('express');
const { asyncHandler } = require('../middleware/asyncHandler');
const { validateBody } = require('../utils/validate');
const { classCreate, classPatch } = require('../utils/schemas');
const ctrl = require('../controllers/classes.controller');

const router = express.Router();

router.get('/', asyncHandler(ctrl.listClasses));
router.get('/:id', asyncHandler(ctrl.getClass));
router.post('/', validateBody(classCreate), asyncHandler(ctrl.createClass));
router.patch('/:id', validateBody(classPatch), asyncHandler(ctrl.patchClass));
router.delete('/:id', asyncHandler(ctrl.deleteClass));

module.exports = router;
