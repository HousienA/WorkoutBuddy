import React, { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';

interface FinishWorkoutModalProps {
    visible: boolean;
    onClose: () => void;
    onSave: (data: { rating: number; notes: string; name: string }) => void;
    defaultName?: string;
}

export function FinishWorkoutModal({ visible, onClose, onSave, defaultName }: FinishWorkoutModalProps) {
    const [rating, setRating] = useState(5);
    const [notes, setNotes] = useState('');
    const [name, setName] = useState(defaultName || '');

    const handleSave = () => {
        onSave({ rating, notes, name: name || defaultName || 'Workout' });
        // Reset fields after save (optional, depends on UX preference)
        setRating(5);
        setNotes('');
        setName(defaultName || ''); // Reset name as well
    };

    return (
        <Modal visible={visible} transparent animationType="slide">
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.overlay}
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={styles.content}>
                        <ScrollView contentContainerStyle={styles.scrollContent}>
                            <Text style={styles.title}>Workout Complete!</Text>

                            <Text style={styles.label}>Workout Name</Text>
                            <TextInput
                                style={styles.input}
                                value={name}
                                onChangeText={setName}
                                placeholder="e.g. Monday Chest Day"
                            />

                            <Text style={styles.label}>Effort Score: {rating}/10</Text>
                            <View style={styles.ratingContainer}>
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                                    <TouchableOpacity
                                        key={num}
                                        style={[styles.ratingButton, rating === num && styles.ratingSelected]}
                                        onPress={() => setRating(num)}
                                    >
                                        <Text style={[styles.ratingText, rating === num && styles.ratingTextSelected]}>{num}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <Text style={styles.label}>Notes</Text>
                            <TextInput
                                style={[styles.input, styles.textArea]}
                                value={notes}
                                onChangeText={setNotes}
                                placeholder="How did it feel? Any PRs?"
                                multiline
                            />

                            <View style={styles.buttons}>
                                <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                                    <Text style={styles.cancelText}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                                    <Text style={styles.saveText}>Save & Finish</Text>
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    </View>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
    content: { backgroundColor: 'white', borderRadius: 20, padding: 20 },
    title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
    label: { fontSize: 16, fontWeight: '600', marginBottom: 10, marginTop: 10 },
    input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12, fontSize: 16, backgroundColor: '#f9f9f9' },
    textArea: { height: 100, textAlignVertical: 'top' },
    ratingContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
    ratingButton: { width: 35, height: 35, borderRadius: 17.5, backgroundColor: '#eee', justifyContent: 'center', alignItems: 'center' },
    ratingSelected: { backgroundColor: '#007AFF' },
    ratingText: { fontWeight: 'bold', color: '#333' },
    ratingTextSelected: { color: 'white' },
    buttons: { flexDirection: 'row', gap: 10, marginTop: 30 },
    cancelButton: { flex: 1, padding: 15, borderRadius: 10, backgroundColor: '#f0f0f0', alignItems: 'center' },
    saveButton: { flex: 1, padding: 15, borderRadius: 10, backgroundColor: '#007AFF', alignItems: 'center' },
    cancelText: { color: '#333', fontWeight: 'bold' },
    saveText: { color: 'white', fontWeight: 'bold' },
    scrollContent: { paddingBottom: 20 }
});
