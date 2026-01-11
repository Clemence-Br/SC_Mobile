import { useState } from 'react';
import { View, Text, Alert, TextInput, StyleSheet, Pressable, Image, ScrollView } from 'react-native';
import * as ImagePicker from "expo-image-picker";
import { FontAwesome6 } from '@expo/vector-icons';
import { saveInterestPoint } from '../api';
import { colors, shadows, borderRadius, spacing } from '../theme';

interface AddMarkerProps {
    clickedLocation: { lat: number; lng: number } | null;
    handleSavePoint: () => void;
}

export default function AddMarker({ clickedLocation, handleSavePoint }: AddMarkerProps) {
    const [title, setTitle] = useState("");
    const [comment, setComment] = useState("");
    const [images, setImages] = useState<string[]>([]);

    const showImageOptions = () => {
        Alert.alert(
            "Ajouter une image",
            "Que souhaitez-vous faire ?",
            [
                { text: "Annuler", style: "cancel" },
                { text: "Prendre une photo", onPress: takePhotos },
                { text: "Choisir dans la galerie", onPress: pickImages },
            ],
            { cancelable: true }
        );
    };

    const pickImages = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsMultipleSelection: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            setImages(prev => [...prev, ...result.assets.map(asset => asset.uri)]);
        }
    };

    const takePhotos = async () => {
        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            allowsMultipleSelection: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            setImages(prev => [...prev, ...result.assets.map(asset => asset.uri)]);
        }
    };

    const removeImage = (index: number) => {
        Alert.alert(
            "Supprimer l'image",
            "Voulez-vous supprimer cette image ?",
            [
                { text: "Annuler", style: "cancel" },
                {
                    text: "Supprimer",
                    style: "destructive",
                    onPress: () => {
                        setImages(prev => prev.filter((_, i) => i !== index));
                    },
                },
            ],
            { cancelable: true }
        );
    };

    const savePoint = async () => {
        await saveInterestPoint({
            id: "",
            order: 0,
            lat: clickedLocation?.lat || 0,
            lng: clickedLocation?.lng || 0,
            title,
            comment,
            images: images || [],
        });
        setTitle("");
        setComment("");
        setImages([]);
        handleSavePoint();
    };

    return (
        <View style={styles.container}>
            {clickedLocation ? (
                <View style={styles.formContainer}>
                    <View style={styles.header}>
                        <FontAwesome6 name="map-pin" size={16} color={colors.primary} />
                        <Text style={styles.headerText}>Nouveau point d'intérêt</Text>
                    </View>
                    
                    <Text style={styles.label}>Titre</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex: Point de contrôle A"
                        placeholderTextColor={colors.textMuted}
                        value={title}
                        onChangeText={setTitle}
                    />
                    
                    <Text style={styles.label}>Commentaire</Text>
                    <TextInput
                        style={styles.textarea}
                        placeholder="Décrivez ce point..."
                        placeholderTextColor={colors.textMuted}
                        value={comment}
                        onChangeText={setComment}
                        multiline
                        textAlignVertical="top"
                    />
                    
                    <Text style={styles.label}>Photos</Text>
                    <View style={styles.imagesContainer}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.imagesScroll}>
                            {images.map((uri, index) => (
                                <Pressable
                                    key={index}
                                    onPress={() => removeImage(index)}
                                    style={styles.thumbnailContainer}
                                >
                                    <Image
                                        source={{ uri: uri }}
                                        style={styles.thumbnail}
                                    />
                                    <View style={styles.removeIcon}>
                                        <FontAwesome6 name="xmark" size={10} color={colors.textLight} />
                                    </View>
                                </Pressable>
                            ))}
                            <Pressable
                                style={styles.addMoreButton}
                                onPress={showImageOptions}
                            >
                                <FontAwesome6 name="plus" size={20} color={colors.textMuted} />
                            </Pressable>
                        </ScrollView>
                    </View>
                    
                    <Pressable 
                        style={({ pressed }) => [styles.saveButton, pressed && styles.saveButtonPressed]}
                        onPress={savePoint}
                    >
                        <FontAwesome6 name="check" size={16} color={colors.textLight} style={{ marginRight: 8 }} />
                        <Text style={styles.saveButtonText}>Ajouter le point</Text>
                    </Pressable>
                </View>
            ) : (
                <View style={styles.placeholderContainer}>
                    <FontAwesome6 name="hand-pointer" size={24} color={colors.primary} />
                    <Text style={styles.placeholderText}>Appuyez sur la carte pour placer un point</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: spacing.xl,
        left: spacing.lg,
        right: spacing.lg,
        backgroundColor: colors.surface,
        borderRadius: borderRadius.xl,
        ...shadows.lg,
    },
    formContainer: {
        padding: spacing.lg,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.lg,
        paddingBottom: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    headerText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.textPrimary,
        marginLeft: spacing.sm,
    },
    label: {
        fontWeight: "600",
        fontSize: 14,
        color: colors.textSecondary,
        marginBottom: spacing.xs,
    },
    input: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: borderRadius.md,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        marginBottom: spacing.md,
        fontSize: 14,
        color: colors.textPrimary,
        backgroundColor: colors.background,
    },
    textarea: {
        height: 80,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: borderRadius.md,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        marginBottom: spacing.md,
        fontSize: 14,
        color: colors.textPrimary,
        backgroundColor: colors.background,
    },
    imagesContainer: {
        marginBottom: spacing.lg,
    },
    imagesScroll: {
        alignItems: 'center',
    },
    thumbnailContainer: {
        position: 'relative',
        marginRight: spacing.md,
        marginTop: spacing.md,
    },
    thumbnail: {
        width: 70,
        height: 70,
        borderRadius: borderRadius.md,
    },
    removeIcon: {
        position: 'absolute',
        top: -6,
        right: -6,
        width: 20,
        height: 20,
        borderRadius: borderRadius.round,
        backgroundColor: colors.danger,
        alignItems: 'center',
        justifyContent: 'center',
    },
    addMoreButton: {
        width: 70,
        height: 70,
        borderRadius: borderRadius.md,
        borderWidth: 2,
        borderColor: colors.border,
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
        marginRight: spacing.md,
        marginTop: spacing.md,
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.primary,
        paddingVertical: spacing.md,
        borderRadius: borderRadius.md,
        ...shadows.sm,
    },
    saveButtonPressed: {
        backgroundColor: colors.primaryDark,
    },
    saveButtonText: {
        color: colors.textLight,
        fontSize: 16,
        fontWeight: '600',
    },
    placeholderContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.lg,
    },
    placeholderText: {
        fontSize: 15,
        color: colors.textSecondary,
        marginLeft: spacing.md,
    },
});