/**
 * useExerciseSearchViewModel.ts
 * 
 * View Model for the Exercise Search functionality.
 * Handles searching, filtering, and pagination of exercises from the ExerciseService.
 */
import { useCallback, useState } from 'react';
import { Exercise } from '../models/types';
import { ExerciseService } from '../services/ExerciseService';

export const useExerciseSearchViewModel = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<Exercise[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const search = useCallback(async (text: string) => {
        setQuery(text);
        if (text.length < 3) {
            setResults([]);
            return;
        }

        setIsLoading(true);
        try {
            const data = await ExerciseService.searchExercises(text);
            setResults(data);
        } catch (error) {
            console.error(error);
            setResults([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    return {
        query,
        results,
        isLoading,
        search,
    };
};
