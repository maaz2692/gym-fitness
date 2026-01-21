const express = require('express');
const { asyncHandler } = require('../middleware/asyncHandler');
const { validateBody } = require('../utils/validate');
const { scheduleCreate, schedulePatch } = require('../utils/schemas');
const ctrl = require('../controllers/classSchedule.controller');

const router = express.Router();

router.get('/', asyncHandler(ctrl.listSchedule));
router.get('/:id', asyncHandler(ctrl.getScheduleItem));
router.post('/', validateBody(scheduleCreate), asyncHandler(ctrl.createScheduleItem));
router.patch('/:id', validateBody(schedulePatch), asyncHandler(ctrl.patchScheduleItem));
router.delete('/:id', asyncHandler(ctrl.deleteScheduleItem));

module.exports = router;
