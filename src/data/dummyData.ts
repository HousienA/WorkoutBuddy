export const WORKOUT_TEMPLATES = [
  {
    id: '1',
    name: 'Push Day',
    muscles: 'Chest, Shoulders, Triceps',
    exercises: [
      { id: '101', name: 'Barbell Bench Press', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 8, weight: 60 })) },
      { id: '102', name: 'Overhead Press', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 10, weight: 40 })) },
      { id: '103', name: 'Incline Dumbbell Press', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 10, weight: 24 })) },
      { id: '104', name: 'Lateral Raises', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 15, weight: 10 })) },
      { id: '105', name: 'Tricep Pushdown', targetSets: 4, setsData: Array.from({ length: 4 }, () => ({ reps: 12, weight: 25 })) },
    ],
  },
  {
    id: '2',
    name: 'Pull Day',
    muscles: 'Back, Biceps, Rear Delts',
    exercises: [
      { id: '201', name: 'Deadlift', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 5, weight: 100 })) },
      { id: '202', name: 'Pull Ups', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 8, weight: 0 })) },
      { id: '203', name: 'Barbell Row', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 10, weight: 60 })) },
      { id: '204', name: 'Face Pulls', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 15, weight: 20 })) },
      { id: '205', name: 'Barbell Curls', targetSets: 4, setsData: Array.from({ length: 4 }, () => ({ reps: 12, weight: 30 })) },
    ],
  },
  {
    id: '3',
    name: 'Leg Day',
    muscles: 'Quads, Hamstrings, Calves, Glutes',
    exercises: [
      { id: '301', name: 'Barbell Squat', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 6, weight: 80 })) },
      { id: '302', name: 'Romanian Deadlift', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 10, weight: 70 })) },
      { id: '303', name: 'Leg Press', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 12, weight: 120 })) },
      { id: '304', name: 'Leg Extensions', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 15, weight: 40 })) },
      { id: '305', name: 'Calf Raises', targetSets: 4, setsData: Array.from({ length: 4 }, () => ({ reps: 15, weight: 60 })) },
    ],
  },
  {
    id: '4',
    name: 'Upper Body',
    muscles: 'Chest, Back, Shoulders, Arms',
    exercises: [
      { id: '401', name: 'Bench Press', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 8, weight: 60 })) },
      { id: '402', name: 'Bent Over Row', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 10, weight: 60 })) },
      { id: '403', name: 'Overhead Press', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 10, weight: 40 })) },
      { id: '404', name: 'Lat Pulldown', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 12, weight: 50 })) },
      { id: '405', name: 'Bicep Curls', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 12, weight: 15 })) },
      { id: '406', name: 'Tricep Extensions', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 12, weight: 15 })) },
    ],
  },
  {
    id: '5',
    name: 'Lower Body',
    muscles: 'Quads, Hamstrings, Glutes',
    exercises: [
      { id: '501', name: 'Squat', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 8, weight: 80 })) },
      { id: '502', name: 'Lunges', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 10, weight: 20 })) },
      { id: '503', name: 'Leg Curls', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 12, weight: 30 })) },
      { id: '504', name: 'Calf Raises', targetSets: 4, setsData: Array.from({ length: 4 }, () => ({ reps: 15, weight: 50 })) },
    ],
  },
  {
    id: '6',
    name: 'Full Body',
    muscles: 'Full Body',
    exercises: [
      { id: '601', name: 'Squat', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 6, weight: 80 })) },
      { id: '602', name: 'Bench Press', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 8, weight: 60 })) },
      { id: '603', name: 'Bent Over Row', targetSets: 3, setsData: Array.from({ length: 3 }, () => ({ reps: 10, weight: 60 })) },
      { id: '604', name: 'Overhead Press', targetSets: 2, setsData: Array.from({ length: 2 }, () => ({ reps: 12, weight: 35 })) },
      { id: '605', name: 'Deadlift', targetSets: 1, setsData: Array.from({ length: 1 }, () => ({ reps: 5, weight: 100 })) },
    ],
  },
];
