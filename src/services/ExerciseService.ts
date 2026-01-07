import { BASE_URL, RAPID_API_HOST, RAPID_API_KEY } from '../constants/Api';
import { Exercise } from '../models/types';

export const ExerciseService = {
    searchExercises: async (query: string): Promise<Exercise[]> => {
        if (!query) return [];

        // If the key is still a placeholder, return mock data to avoid API errors during dev
        if (RAPID_API_KEY === 'YOUR_RAPID_API_KEY_HERE') {
            console.warn('Using mock data because API Key is missing.');
            return [
                { id: 'mock1', name: `Mock: ${query} Push Up`, bodyPart: 'chest', target: 'pectorals', sets: 3, reps: 10, weight: 0 },
                { id: 'mock2', name: `Mock: ${query} Pull Up`, bodyPart: 'back', target: 'lats', sets: 3, reps: 8, weight: 0 },
            ];
        }

        const url = `${BASE_URL}/exercises/name/${query.toLowerCase()}`;
        const options = {
            method: 'GET',
            headers: {
                'x-rapidapi-key': RAPID_API_KEY,
                'x-rapidapi-host': RAPID_API_HOST,
            },
        };

        try {
            constresponse = await fetch(url, options);
            const data = await response.json();

            // Map API response to our Exercise model
            // API returns: { id, name, bodyPart, target, equipment, gifUrl, ... }
            return data.slice(0, 20).map((item: any) => ({
                id: item.id,
                name: item.name,
                bodyPart: item.bodyPart,
                target: item.target,
                equipment: item.equipment,
                gifUrl: item.gifUrl,
                sets: 3, // Defaults
                reps: 10,
                weight: 0,
            }));
        } catch (error) {
            console.error('Error fetching exercises:', error);
            return [];
        }
    },
};
