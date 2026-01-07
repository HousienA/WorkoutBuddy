import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { useWorkout } from '../context/WorkoutContext';
import { Exercise, WorkoutTemplate } from '../models/types';

export const useEditTemplateViewModel = (templateId: string) => {
    const { getTemplate, updateTemplate } = useWorkout();
    const router = useRouter();

    const initialTemplate = getTemplate(templateId);
    const [template, setTemplate] = useState<WorkoutTemplate | undefined>(initialTemplate);

    const removeExercise = useCallback((exerciseId: string) => {
        if (!template) return;

        const updatedExercises = template.exercises.filter(e => e.id !== exerciseId);
        setTemplate({ ...template, exercises: updatedExercises });
    }, [template]);

    const saveChanges = useCallback(() => {
        if (template && initialTemplate) {
            updateTemplate(template.id, { exercises: template.exercises });
            router.back();
        }
    }, [template, initialTemplate, updateTemplate, router]);

    const addExercise = useCallback((exercise: Exercise) => {
        if (!template) return;

        // Check if duplicate? Maybe allow duplicates for supersets, but distinct IDs needed.
        // For now, let's just append.
        // We need to ensure unique ID if adding same exercise multiple times
        const newExercise = { ...exercise, id: `${exercise.id}-${Date.now()}` };

        setTemplate(prev => {
            if (!prev) return undefined;
            return {
                ...prev,
                exercises: [...prev.exercises, newExercise]
            }
        });
    }, [template]);

    return {
        template,
        removeExercise,
        saveChanges,
        addExercise
    };
};
