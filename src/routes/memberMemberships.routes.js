const express = require('express');
const { asyncHandler } = require('../middleware/asyncHandler');
const { validateBody } = require('../utils/validate');
const { memberMembershipCreate, memberMembershipPatch } = require('../utils/schemas');
const ctrl = require('../controllers/memberMemberships.controller');

const router = express.Router();

router.get('/', asyncHandler(ctrl.listMemberMemberships));
router.get('/:id', asyncHandler(ctrl.getMemberMembership));
router.post('/', validateBody(memberMembershipCreate), asyncHandler(ctrl.createMemberMembership));
router.patch('/:id', validateBody(memberMembershipPatch), asyncHandler(ctrl.patchMemberMembership));
router.delete('/:id', asyncHandler(ctrl.deleteMemberMembership));

module.exports = router;
