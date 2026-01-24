/**
 * StorageService.ts
 * 
 * Handles general local storage operations using AsyncStorage.
 * Used for persisting user data, templates, and other app settings/state
 * that need to survive app restarts.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WORKOUT_TEMPLATES as DEFAULT_TEMPLATES } from '../data/dummyData';
import { WorkoutTemplate } from '../models/types';

const TEMPLATES_STORAGE_KEY = '@workout_templates';

export const StorageService = {
    saveTemplates: async (templates: WorkoutTemplate[]): Promise<void> => {
        try {
            const jsonValue = JSON.stringify(templates);
            await AsyncStorage.setItem(TEMPLATES_STORAGE_KEY, jsonValue);
        } catch (e) {
            console.error('Failed to save templates', e);
            throw e;
        }
    },

    loadTemplates: async (): Promise<WorkoutTemplate[]> => {
        try {
            const jsonValue = await AsyncStorage.getItem(TEMPLATES_STORAGE_KEY);
            if (jsonValue != null) {
                return JSON.parse(jsonValue);
            } else {
                await StorageService.saveTemplates(DEFAULT_TEMPLATES);
                return DEFAULT_TEMPLATES;
            }
        } catch (e) {
            console.error('Failed to load templates', e);
            return DEFAULT_TEMPLATES;
        }
    },

    saveCompletedWorkouts: async (workouts: any[]): Promise<void> => {
        try {
            const jsonValue = JSON.stringify(workouts);
            await AsyncStorage.setItem('@completed_workouts', jsonValue);
        } catch (e) {
            console.error('Failed to save completed workouts', e);
        }
    },

    loadCompletedWorkouts: async (): Promise<any[]> => {
        try {
            const jsonValue = await AsyncStorage.getItem('@completed_workouts');
            return jsonValue != null ? JSON.parse(jsonValue) : [];
        } catch (e) {
            console.error('Failed to load completed workouts', e);
            return [];
        }
    },
};
