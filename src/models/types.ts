export interface Set {
    reps: number;
    weight: number;
}

export interface Exercise {
    id: string;
    name: string;
    bodyPart?: string;
    target?: string; // specific muscle
    equipment?: string;
    gifUrl?: string; // from ExerciseDB
    sets: number; // target sets
    reps: number; // target reps
    weight: number; // target weight
}

export interface WorkoutTemplate {
    id: string;
    name: string;
    exercises: Exercise[];
    muscles?: string;
}
