import { useState } from 'react';
import { View, Text, Alert, TextInput, StyleSheet, Pressable, Image, ScrollView, Button } from 'react-native';
import * as ImagePicker from "expo-image-picker";
import { saveInterestPoint } from '../api';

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
        <View
            style={{
                position: 'absolute',
                flexDirection: 'row',
                bottom: 20,
                left: 20,
                right: 20,
                backgroundColor: '#ffffff',
                padding: 15,
                borderRadius: 15,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.25,
                shadowRadius: 6,
                elevation: 6,
                alignItems: 'center',
                justifyContent: 'space-between',
            }}
        >
            {clickedLocation ? (
                <View style={{ display: 'flex', flex: 1, alignItems: 'center' }}>
                    <Text style={styles.label}>Titre</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Titre du point d'intérêt"
                        placeholderTextColor="#999"
                        value={title}
                        onChangeText={setTitle}
                    />
                    <Text style={styles.label}>Commentaire</Text>
                    <TextInput
                        style={styles.textarea}
                        placeholder="Votre commentaire"
                        placeholderTextColor="#999"
                        value={comment}
                        onChangeText={setComment}
                        multiline
                        textAlignVertical="top"
                    />
                        <View style={{ height: 120, marginBottom: 12, marginRight: 12, marginLeft: 12 }}>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center' }}>
                                {images.map((uri, index) => (
                                    <Pressable
                                        key={index}
                                        onPress={() => removeImage(index)}
                                    >
                                    <Image
                                        key={index}
                                        source={{ uri: uri }}
                                        style={styles.thumbnail}
                                    />
                                    </Pressable>
                                ))}
                                <Pressable
                                    style={styles.addMoreButton}
                                    onPress={showImageOptions}
                                >
                                    <Text style={{ fontSize: 24, color: '#666' }}>+</Text>
                                </Pressable>
                            </ScrollView>
                        </View>
                    <Button title="Ajouter" onPress={savePoint} />
                </View>
            ) : (
                <Text style={{ fontSize: 16 }}>Appuyer sur la carte pour ajouter un point 📍</Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    label: {
        fontWeight: "bold",
        fontSize: 16,
        marginBottom: 8,
    },
    input: {
        borderColor: "gray",
        borderWidth: 1,
        marginBottom: 12,
        paddingHorizontal: 10,
        paddingVertical: 8,
        width: "80%",
        borderRadius: 6,
    },
    textarea: {
        height: 100,
        borderColor: "gray",
        borderWidth: 1,
        marginBottom: 12,
        paddingHorizontal: 10,
        paddingVertical: 8,
        width: "80%",
        borderRadius: 6,
    },
    thumbnail: {
        width: 100,
        height: 100,
        borderRadius: 8,
        marginRight: 10,
    },
    addMoreButton: {
        width: 60,
        height: 60,
        borderRadius: 30,
        borderWidth: 1,
        borderColor: '#ccc',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fafafa',
        marginRight: 10,
    },
    imageContainer: {
        margin: 20,
        width: 200,
        height: 200,
        borderWidth: 2,
        borderColor: "#666",
        borderStyle: "solid",
        borderRadius: 8,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
        backgroundColor: "transparent",
    },
    imagePlaceholder: {
        margin: 20,
        width: 200,
        height: 200,
        borderWidth: 2,
        borderColor: "#ccc",
        borderStyle: "dashed",
        borderRadius: 8,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
        backgroundColor: "#fafafa",
    },
});

  