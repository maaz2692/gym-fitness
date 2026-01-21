const express = require('express');
const { asyncHandler } = require('../middleware/asyncHandler');
const { validateBody } = require('../utils/validate');
const { enrollmentCreate, enrollmentPatch } = require('../utils/schemas');
const ctrl = require('../controllers/classEnrollments.controller');

const router = express.Router();

router.get('/', asyncHandler(ctrl.listEnrollments));
router.get('/:id', asyncHandler(ctrl.getEnrollment));
router.post('/', validateBody(enrollmentCreate), asyncHandler(ctrl.createEnrollment));
router.patch('/:id', validateBody(enrollmentPatch), asyncHandler(ctrl.patchEnrollment));
router.delete('/:id', asyncHandler(ctrl.deleteEnrollment));

module.exports = router;
