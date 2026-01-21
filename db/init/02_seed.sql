-- Seed data (synthetic) - based on your provided inserts

INSERT INTO members
(first_name, last_name, email, phone, gender, date_of_birth, join_date)
VALUES
('Ankit', 'Semwal', 'ankit@gym.com', '9999999999', 'Male', '1999-06-12', '2024-01-10'),
('Maaz', 'Mustafa', 'amit@gym.com', '8888888888', 'Male', '1998-03-10', '2024-02-15'),
('Zexin', 'Wang', 'neha@gym.com', '7777777777', 'Female', '1997-08-22', '2024-01-20'),
('Rohit', 'Verma', 'rohit@gym.com', '6666666666', 'Male', '1996-12-05', '2024-03-01'),
('Priya', 'Singh', 'priya@gym.com', '5555555555', 'Female', '2000-01-30', '2024-02-05'),
('Karan', 'Mehta', 'karan@gym.com', '4444444444', 'Male', '1995-09-18', '2024-03-12'),
('Sneha', 'Gupta', 'sneha@gym.com', '3333333333', 'Female', '1999-11-11', '2024-01-25'),
('Arjun', 'Malhotra', 'arjun@gym.com', '2222222222', 'Male', '1997-04-14', '2024-02-28');

INSERT INTO trainers
(first_name, last_name, specialization, email)
VALUES
('Rahul', 'Verma', 'Strength Training', 'rahul.trainer@gym.com'),
('Neha', 'Sharma', 'Yoga', 'neha.trainer@gym.com'),
('Vikram', 'Singh', 'CrossFit', 'vikram.trainer@gym.com'),
('Pooja', 'Mehta', 'Zumba', 'pooja.trainer@gym.com'),
('Aman', 'Khan', 'Cardio & HIIT', 'aman.trainer@gym.com');

INSERT INTO memberships
(name, duration_months, price)
VALUES
('Monthly', 1, 40.00),
('Quarterly', 3, 110.00),
('Half-Yearly', 6, 210.00),
('Annual', 12, 400.00),
('Student Plan', 3, 90.00);

INSERT INTO member_memberships
(member_id, membership_id, start_date, end_date, status)
VALUES
(1, 4, '2024-01-10', '2025-01-09', 'active'),
(2, 2, '2024-02-15', '2024-05-14', 'active'),
(3, 1, '2024-01-20', '2024-02-19', 'expired'),
(4, 3, '2024-03-01', '2024-08-31', 'active'),
(5, 5, '2024-02-05', '2024-05-04', 'active'),
(6, 1, '2024-03-12', '2024-04-11', 'active'),
(7, 2, '2024-01-25', '2024-04-24', 'expired'),
(8, 4, '2024-02-28', '2025-02-27', 'active');

INSERT INTO classes
(class_name, description, capacity)
VALUES
('Yoga', 'Mind and body relaxation yoga sessions', 25),
('Zumba', 'High-energy dance workout', 30),
('HIIT', 'High Intensity Interval Training', 20),
('CrossFit', 'Strength and conditioning program', 15),
('Pilates', 'Core strength and flexibility training', 20),
('Spinning', 'Indoor cycling cardio workout', 25);

INSERT INTO class_schedule
(class_id, trainer_id, schedule_date, start_time, end_time)
VALUES
(1, 2, '2024-04-01', '07:00', '08:00'),
(2, 4, '2024-04-01', '09:00', '10:00'),
(3, 5, '2024-04-02', '18:00', '19:00'),
(4, 3, '2024-04-02', '19:00', '20:00'),
(1, 2, '2024-04-03', '07:00', '08:00'),
(6, 1, '2024-04-03', '06:00', '07:00'),
(5, 2, '2024-04-04', '17:00', '18:00'),
(2, 4, '2024-04-04', '18:00', '19:00');

INSERT INTO class_enrollments
(schedule_id, member_id, enrollment_date)
VALUES
(1, 1, '2024-03-30'),
(1, 3, '2024-03-30'),
(2, 2, '2024-03-31'),
(2, 5, '2024-03-31'),
(3, 4, '2024-04-01'),
(3, 6, '2024-04-01'),
(4, 7, '2024-04-01'),
(5, 8, '2024-04-02'),
(6, 1, '2024-04-02'),
(7, 5, '2024-04-03');
