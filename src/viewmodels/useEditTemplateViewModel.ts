/**
 * useEditTemplateViewModel.ts
 * 
 * View Model for the Template Editing Screen.
 * Manages the state and logic for creating or updating workout templates,
 * including adding/removing exercises, reordering, and saving the template.
 */
import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { useWorkout } from '../context/WorkoutContext';
import { Exercise } from '../models/types';

export const useEditTemplateViewModel = (templateId: string) => {
    const { templates, updateTemplate } = useWorkout();
    const router = useRouter();

    const template = templates.find(t => t.id === templateId);

    const removeExercise = (exerciseId: string) => {
        if (!template) return;
        const updatedExercises = template.exercises.filter(e => e.id !== exerciseId);
        updateTemplate(templateId, { exercises: updatedExercises });
    };

    const addSet = (exerciseId: string) => {
        if (!template) return;
        const updatedExercises = template.exercises.map(e => {
            if (e.id === exerciseId) {
                const lastSet = e.setsData && e.setsData.length > 0 ? e.setsData[e.setsData.length - 1] : { reps: 0, weight: 0 };
                const newSetsData = [...(e.setsData || []), { ...lastSet }];
                return {
                    ...e,
                    setsData: newSetsData,
                    targetSets: newSetsData.length
                };
            }
            return e;
        });
        updateTemplate(templateId, { exercises: updatedExercises });
    };

    const removeSet = (exerciseId: string, setIndex: number) => {
        if (!template) return;
        const updatedExercises = template.exercises.map(e => {
            if (e.id === exerciseId && e.setsData) {
                const newSetsData = e.setsData.filter((_, index) => index !== setIndex);
                return {
                    ...e,
                    setsData: newSetsData,
                    targetSets: newSetsData.length
                };
            }
            return e;
        });
        updateTemplate(templateId, { exercises: updatedExercises });
    };

    const updateSet = (exerciseId: string, setIndex: number, field: 'reps' | 'weight', value: number) => {
        if (!template) return;
        const updatedExercises = template.exercises.map(e => {
            if (e.id === exerciseId && e.setsData) {
                const newSetsData = e.setsData.map((s, index) => {
                    if (index === setIndex) {
                        return { ...s, [field]: value };
                    }
                    return s;
                });
                return { ...e, setsData: newSetsData };
            }
            return e;
        });
        updateTemplate(templateId, { exercises: updatedExercises });
    };

    const saveChanges = useCallback(() => {
        router.back();
    }, [router]);

    const addExercise = useCallback((exercise: Exercise) => {
        if (!template) return;
        // Check if setsData needs init (if coming from search without it)
        const exerciseWithSets = {
            ...exercise,
            id: `${exercise.id}-${Date.now()}`,
            setsData: exercise.setsData || Array.from({ length: exercise.targetSets || 3 }, () => ({ reps: 0, weight: 0 }))
        };

        const updatedExercises = [...template.exercises, exerciseWithSets];
        updateTemplate(templateId, { exercises: updatedExercises });
    }, [template, templateId, updateTemplate]);

    return {
        template,
        removeExercise,
        addSet,
        removeSet,
        updateSet,
        saveChanges,
        addExercise
    };
};
