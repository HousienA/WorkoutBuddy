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
    gifUrl?: string; // animation
    imageUrl?: string; // static image
    videoUrl?: string; // video if available
    instructions?: string[]; // step by step instructions
    targetSets: number; // target sets count
    setsData?: Set[]; // Array of actual sets with specific weight/reps
}

export interface WorkoutTemplate {
    id: string;
    name: string;
    exercises: Exercise[];
    muscles?: string;
}

export interface CompletedWorkout {
    id: string;
    templateId: string;
    templateName: string;
    date: string;
    durationSeconds?: number;
    exercisesCompleted?: number;
    muscles?: string;
    exercises?: Exercise[];
    rating?: number; // 1-10
    notes?: string;
    name?: string; // Custom name or default
}
