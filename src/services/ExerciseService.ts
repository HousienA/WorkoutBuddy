/**
 * ExerciseService.ts
 * 
 * Manages exercise data and API interactions.
 * Fetches exercises from the external API, handles caching/local storage of exercise data,
 * and provides search functionality for exercises.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL, RAPID_API_HOST, RAPID_API_KEY } from '../constants/Api';
import { Exercise } from '../models/types';

const QUERY_CACHE_KEY = '@query_cache_v4';

export const ExerciseService = {
    searchExercises: async (query: string): Promise<Exercise[]> => {
        if (!query || query.length < 3) return [];

        const lowerQ = query.toLowerCase();

        try {
            const rawCache = await AsyncStorage.getItem(QUERY_CACHE_KEY);
            const cache = rawCache ? JSON.parse(rawCache) : {};

            // Check if query exists in cache
            if (cache[lowerQ]) {
                console.log(`[Cache Hit] Returning results for "${lowerQ}"`);
                return cache[lowerQ];
            }

            // Fetch from API if not cached
            console.log(`[API Fetch] Searching for "${lowerQ}"...`);

            const url = `${BASE_URL}/api/v1/exercises/search?search=${encodeURIComponent(lowerQ)}&limit=50`;
            const options = {
                method: 'GET',
                headers: {
                    'x-rapidapi-key': RAPID_API_KEY,
                    'x-rapidapi-host': RAPID_API_HOST,
                },
            };

            const response = await fetch(url, options);
            if (!response.ok) {
                if (response.status === 429) console.error("API Rate Limit Exceeded");
                return [];
            }

            const data = await response.json();

            const exercisesArray = data.data || data;

            if (!Array.isArray(exercisesArray)) {
                console.error("API returned non-array:", data);
                return [];
            }

            const mapped: Exercise[] = exercisesArray.slice(0, 50).map((item: any) => ({
                id: item.exerciseId || item.id,
                name: item.name,
                bodyPart: item.bodyPart,
                target: item.target,
                equipment: item.equipment,
                imageUrl: item.imageUrl,
                gifUrl: item.gifUrl || item.imageUrl,
                videoUrl: item.videoUrl,
                instructions: item.instructions,
                targetSets: 3,
                setsData: Array.from({ length: 3 }, () => ({ reps: 10, weight: 0 }))
            }));

            cache[lowerQ] = mapped;
            await AsyncStorage.setItem(QUERY_CACHE_KEY, JSON.stringify(cache));

            return mapped;

        } catch (error) {
            console.error('Error in searchExercises:', error);
            return [];
        }
    },
};
