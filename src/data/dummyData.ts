export const WORKOUT_TEMPLATES = [
  {
    id: '1',
    name: 'Push Day',
    muscles: 'Chest, Shoulders, Triceps',
    exercises: [
      { id: '101', name: 'Barbell Bench Press', sets: 3, reps: 8, weight: 60 },
      { id: '102', name: 'Overhead Press', sets: 3, reps: 10, weight: 40 },
      { id: '103', name: 'Incline Dumbbell Press', sets: 3, reps: 10, weight: 24 },
      { id: '104', name: 'Lateral Raises', sets: 3, reps: 15, weight: 10 },
      { id: '105', name: 'Tricep Pushdown', sets: 4, reps: 12, weight: 25 },
    ],
  },
  {
    id: '2',
    name: 'Pull Day',
    muscles: 'Back, Biceps, Rear Delts',
    exercises: [
      { id: '201', name: 'Deadlift', sets: 3, reps: 5, weight: 100 },
      { id: '202', name: 'Pull Ups', sets: 3, reps: 8, weight: 0 },
      { id: '203', name: 'Barbell Row', sets: 3, reps: 10, weight: 60 },
      { id: '204', name: 'Face Pulls', sets: 3, reps: 15, weight: 20 },
      { id: '205', name: 'Barbell Curls', sets: 4, reps: 12, weight: 30 },
    ],
  },
  {
    id: '3',
    name: 'Leg Day',
    muscles: 'Quads, Hamstrings, Calves, Glutes',
    exercises: [
      { id: '301', name: 'Barbell Squat', sets: 3, reps: 6, weight: 80 },
      { id: '302', name: 'Romanian Deadlift', sets: 3, reps: 10, weight: 70 },
      { id: '303', name: 'Leg Press', sets: 3, reps: 12, weight: 120 },
      { id: '304', name: 'Leg Extensions', sets: 3, reps: 15, weight: 40 },
      { id: '305', name: 'Calf Raises', sets: 4, reps: 15, weight: 60 },
    ],
  },
  {
    id: '4',
    name: 'Upper Body',
    muscles: 'Chest, Back, Shoulders, Arms',
    exercises: [
      { id: '401', name: 'Bench Press', sets: 3, reps: 8, weight: 60 },
      { id: '402', name: 'Bent Over Row', sets: 3, reps: 10, weight: 60 },
      { id: '403', name: 'Overhead Press', sets: 3, reps: 10, weight: 40 },
      { id: '404', name: 'Lat Pulldown', sets: 3, reps: 12, weight: 50 },
      { id: '405', name: 'Bicep Curls', sets: 3, reps: 12, weight: 15 },
      { id: '406', name: 'Tricep Extensions', sets: 3, reps: 12, weight: 15 },
    ],
  },
  {
    id: '5',
    name: 'Lower Body',
    muscles: 'Quads, Hamstrings, Glutes',
    exercises: [
      { id: '501', name: 'Squat', sets: 3, reps: 8, weight: 80 },
      { id: '502', name: 'Lunges', sets: 3, reps: 10, weight: 20 },
      { id: '503', name: 'Leg Curls', sets: 3, reps: 12, weight: 30 },
      { id: '504', name: 'Calf Raises', sets: 4, reps: 15, weight: 50 },
    ],
  },
  {
    id: '6',
    name: 'Full Body',
    muscles: 'Full Body',
    exercises: [
      { id: '601', name: 'Squat', sets: 3, reps: 6, weight: 80 },
      { id: '602', name: 'Bench Press', sets: 3, reps: 8, weight: 60 },
      { id: '603', name: 'Bent Over Row', sets: 3, reps: 10, weight: 60 },
      { id: '604', name: 'Overhead Press', sets: 2, reps: 12, weight: 35 },
      { id: '605', name: 'Deadlift', sets: 1, reps: 5, weight: 100 },
    ],
  },
];
