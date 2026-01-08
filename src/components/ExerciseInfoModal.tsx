import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Dimensions, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Exercise } from '../models/types';

interface ExerciseInfoModalProps {
    exercise: Exercise | null;
    visible: boolean;
    onClose: () => void;
}

const { width } = Dimensions.get('window');

export const ExerciseInfoModal: React.FC<ExerciseInfoModalProps> = ({ exercise, visible, onClose }) => {
    if (!exercise) return null;

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <View style={styles.header}>
                        <Text style={styles.title} numberOfLines={1}>{exercise.name}</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <Ionicons name="close" size={24} color="#333" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                        {(exercise.gifUrl || exercise.imageUrl) ? (
                            <Image
                                source={{ uri: exercise.gifUrl || exercise.imageUrl }}
                                style={styles.media}
                                resizeMode="contain"
                            />
                        ) : (
                            <View style={styles.placeholderMedia}>
                                <Ionicons name="barbell-outline" size={48} color="#ccc" />
                            </View>
                        )}

                        <View style={styles.metaContainer}>
                            <View style={styles.tag}>
                                <Text style={styles.tagText}>{exercise.bodyPart}</Text>
                            </View>
                            <View style={styles.tag}>
                                <Text style={styles.tagText}>{exercise.target}</Text>
                            </View>
                            <View style={[styles.tag, { backgroundColor: '#E3F2FD' }]}>
                                <Text style={[styles.tagText, { color: '#1976D2' }]}>{exercise.equipment}</Text>
                            </View>
                        </View>

                        {exercise.instructions && exercise.instructions.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Instructions</Text>
                                {exercise.instructions.map((step, index) => (
                                    <View key={index} style={styles.instructionStep}>
                                        <View style={styles.stepNumber}>
                                            <Text style={styles.stepNumberText}>{index + 1}</Text>
                                        </View>
                                        <Text style={styles.stepText}>{step}</Text>
                                    </View>
                                ))}
                            </View>
                        )}

                        {!exercise.instructions && (
                            <View style={styles.section}>
                                <Text style={styles.infoText}>No detailed instructions available for this exercise.</Text>
                            </View>
                        )}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: 'white',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        height: '85%',
        paddingTop: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        flex: 1,
        marginRight: 10,
    },
    closeButton: {
        padding: 5,
    },
    scrollContent: {
        padding: 20,
    },
    media: {
        width: '100%',
        height: width * 0.7,
        borderRadius: 12,
        backgroundColor: '#f9f9f9',
        marginBottom: 20,
    },
    placeholderMedia: {
        width: '100%',
        height: width * 0.7,
        borderRadius: 12,
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    metaContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 20,
    },
    tag: {
        backgroundColor: '#F5F5F5',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        marginRight: 8,
        marginBottom: 8,
    },
    tagText: {
        fontSize: 12,
        color: '#666',
        fontWeight: '600',
        textTransform: 'capitalize',
    },
    section: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 12,
    },
    instructionStep: {
        flexDirection: 'row',
        marginBottom: 12,
        paddingRight: 10,
    },
    stepNumber: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#007AFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        marginTop: 2,
    },
    stepNumberText: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
    },
    stepText: {
        flex: 1,
        fontSize: 15,
        color: '#444',
        lineHeight: 22,
    },
    infoText: {
        fontSize: 14,
        color: '#888',
        fontStyle: 'italic',
    }
});
