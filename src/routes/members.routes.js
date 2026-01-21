const express = require('express');
const { asyncHandler } = require('../middleware/asyncHandler');
const { validateBody } = require('../utils/validate');
const { memberCreate, memberPatch } = require('../utils/schemas');
const ctrl = require('../controllers/members.controller');

const router = express.Router();

router.get('/', asyncHandler(ctrl.listMembers));
router.get('/:id', asyncHandler(ctrl.getMember));
router.post('/', validateBody(memberCreate), asyncHandler(ctrl.createMember));
router.post('/batch', asyncHandler(ctrl.createMembersBatch));
router.patch('/:id', validateBody(memberPatch), asyncHandler(ctrl.patchMember));
router.delete('/:id', asyncHandler(ctrl.deleteMember));

module.exports = router;
