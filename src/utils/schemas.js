const { z } = require('zod');

const genderEnum = z.enum(['Male', 'Female', 'Other']);
const statusEnum = z.enum(['active', 'expired', 'cancelled']);

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD');
const timeHHMM = z.string().regex(/^\d{2}:\d{2}$/, 'Expected HH:MM');

const memberCreate = z.object({
  first_name: z.string().min(1).max(50),
  last_name: z.string().min(1).max(50),
  email: z.string().email().max(100),
  phone: z.string().min(7).max(15).optional(),
  gender: genderEnum.optional(),
  date_of_birth: isoDate.optional(),
  join_date: isoDate.optional()
});

const memberPatch = memberCreate.partial();

const trainerCreate = z.object({
  first_name: z.string().min(1).max(50),
  last_name: z.string().min(1).max(50),
  specialization: z.string().min(1).max(100).optional(),
  email: z.string().email().max(100)
});
const trainerPatch = trainerCreate.partial();

const membershipCreate = z.object({
  name: z.string().min(1).max(50),
  duration_months: z.number().int().positive(),
  price: z.number().nonnegative()
});
const membershipPatch = membershipCreate.partial();

const memberMembershipCreate = z.object({
  member_id: z.number().int().positive(),
  membership_id: z.number().int().positive(),
  start_date: isoDate,
  end_date: isoDate,
  status: statusEnum.default('active')
});
const memberMembershipPatch = memberMembershipCreate.partial();

const classCreate = z.object({
  class_name: z.string().min(1).max(50),
  description: z.string().max(1000).optional(),
  capacity: z.number().int().positive()
});
const classPatch = classCreate.partial();

const scheduleCreate = z.object({
  class_id: z.number().int().positive(),
  trainer_id: z.number().int().positive(),
  schedule_date: isoDate,
  start_time: timeHHMM,
  end_time: timeHHMM
});
const schedulePatch = scheduleCreate.partial();

const enrollmentCreate = z.object({
  schedule_id: z.number().int().positive(),
  member_id: z.number().int().positive(),
  enrollment_date: isoDate.optional()
});
const enrollmentPatch = enrollmentCreate.partial();

module.exports = {
  memberCreate,
  memberPatch,
  trainerCreate,
  trainerPatch,
  membershipCreate,
  membershipPatch,
  memberMembershipCreate,
  memberMembershipPatch,
  classCreate,
  classPatch,
  scheduleCreate,
  schedulePatch,
  enrollmentCreate,
  enrollmentPatch,
};
