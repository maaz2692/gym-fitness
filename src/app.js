const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const membersRoutes = require('./routes/members.routes');
const trainersRoutes = require('./routes/trainers.routes');
const membershipsRoutes = require('./routes/memberships.routes');
const memberMembershipsRoutes = require('./routes/memberMemberships.routes');
const classesRoutes = require('./routes/classes.routes');
const scheduleRoutes = require('./routes/classSchedule.routes');
const enrollmentsRoutes = require('./routes/classEnrollments.routes');
const reportsRoutes = require('./routes/reports.routes');

const { notFound } = require('./middleware/notFound');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/health', (req, res) => {
  res.json({ ok: true, service: 'gym-fitness-api' });
});

app.use('/api/members', membersRoutes);
app.use('/api/trainers', trainersRoutes);
app.use('/api/memberships', membershipsRoutes);
app.use('/api/member-memberships', memberMembershipsRoutes);
app.use('/api/classes', classesRoutes);
app.use('/api/class-schedule', scheduleRoutes);
app.use('/api/class-enrollments', enrollmentsRoutes);
app.use('/api/reports', reportsRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = { app };
