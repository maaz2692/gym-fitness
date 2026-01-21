const express = require('express');
const { asyncHandler } = require('../middleware/asyncHandler');
const { validateBody } = require('../utils/validate');
const { membershipCreate, membershipPatch } = require('../utils/schemas');
const ctrl = require('../controllers/memberships.controller');

const router = express.Router();

router.get('/', asyncHandler(ctrl.listMemberships));
router.get('/:id', asyncHandler(ctrl.getMembership));
router.post('/', validateBody(membershipCreate), asyncHandler(ctrl.createMembership));
router.patch('/:id', validateBody(membershipPatch), asyncHandler(ctrl.patchMembership));
router.delete('/:id', asyncHandler(ctrl.deleteMembership));

module.exports = router;
