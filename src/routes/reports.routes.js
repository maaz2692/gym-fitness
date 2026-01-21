const express = require('express');
const { asyncHandler } = require('../middleware/asyncHandler');
const ctrl = require('../controllers/reports.controller');

const router = express.Router();

router.get('/active-members', asyncHandler(ctrl.activeMembers));
router.get('/class-attendance', asyncHandler(ctrl.classAttendance));
router.get('/membership-revenue', asyncHandler(ctrl.membershipRevenue));
router.get('/trainer-load', asyncHandler(ctrl.trainerLoad));

module.exports = router;
