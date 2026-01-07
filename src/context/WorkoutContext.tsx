import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { WorkoutTemplate } from '../models/types';
import { StorageService } from '../services/StorageService';


interface WorkoutContextType {
    templates: WorkoutTemplate[];
    isLoading: boolean;
    addTemplate: (template: WorkoutTemplate) => void;
    updateTemplate: (id: string, updatedTemplate: Partial<WorkoutTemplate>) => void;
    deleteTemplate: (id: string) => void;
    copyTemplate: (id: string) => void;
    getTemplate: (id: string) => WorkoutTemplate | undefined;
    createTemplate: () => string;
    refreshTemplates: () => Promise<void>;
}

const WorkoutContext = createContext<WorkoutContextType | undefined>(undefined);



export const useWorkout = () => {
    const context = useContext(WorkoutContext);
    if (!context) {
        throw new Error('useWorkout must be used within a WorkoutProvider');
    }
    return context;
};



interface WorkoutProviderProps {
    children: ReactNode;
}

export const WorkoutProvider: React.FC<WorkoutProviderProps> = ({ children }) => {
    const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Load templates on mount
    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setIsLoading(true);
        const data = await StorageService.loadTemplates();
        setTemplates(data);
        setIsLoading(false);
    };


    const saveAndSetTemplates = async (newTemplates: WorkoutTemplate[]) => {
        setTemplates(newTemplates);
        await StorageService.saveTemplates(newTemplates);
    };

    const addTemplate = (template: WorkoutTemplate) => {
        const newTemplates = [...templates, template];
        saveAndSetTemplates(newTemplates);
    };

    const updateTemplate = (id: string, updatedTemplate: Partial<WorkoutTemplate>) => {
        const newTemplates = templates.map((t) =>
            t.id === id ? { ...t, ...updatedTemplate } : t
        );
        saveAndSetTemplates(newTemplates);
    };

    const deleteTemplate = (id: string) => {
        console.log('Deleting:', id);
        setTemplates((currentTemplates) => {
            const newTemplates = currentTemplates.filter((t) => t.id !== id);
            StorageService.saveTemplates(newTemplates);
            
            return newTemplates; 
        });
    };


    const copyTemplate = (id: string) => {
        const templateToCopy = templates.find((t) => t.id === id);
        if (templateToCopy) {
            const newTemplate: WorkoutTemplate = {
                ...templateToCopy,
                id: Date.now().toString(),
                name: `Copy of ${templateToCopy.name}`,
            };
            const newTemplates = [...templates, newTemplate];
            saveAndSetTemplates(newTemplates);
        }
    };

    const getTemplate = (id: string) => {
        return templates.find((t) => t.id === id);
    };

    const createTemplate = (): string => {
    const newId = Date.now().toString();
    const newTemplate: WorkoutTemplate = {
        id: newId,
        name: 'New Workout',
        muscles: 'Mixed',
        exercises: []
    };
    // Använd din befintliga helper för att spara
    const newTemplates = [...templates, newTemplate];
    saveAndSetTemplates(newTemplates);
    return newId;
};


    return (
        <WorkoutContext.Provider
            value={{
                templates,
                isLoading,
                addTemplate,
                updateTemplate,
                deleteTemplate,
                copyTemplate,
                getTemplate,
                createTemplate,
                refreshTemplates: loadData,
            }}
        >
            {children}
        </WorkoutContext.Provider>
    );
};
