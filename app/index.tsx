import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Image,
  TouchableOpacity,
  Alert,
  Button,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [comment, setComment] = useState("");

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      console.log(result.assets[0].uri);
      setImage(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    console.log(result);

    if (!result.canceled) {
      console.log(result.assets[0].uri);
      setImage(result.assets[0].uri);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Commentaire</Text>
      <TextInput
        style={styles.input}
        placeholder="Votre commentaire"
        value={comment}
        onChangeText={setComment}
        multiline
        textAlignVertical="top"
      />
      <TouchableOpacity
        style={[image ? styles.imageContainer : styles.imagePlaceholder]}
        onPress={() =>
          Alert.alert(
            "Choisir une image",
            "Que souhaitez-vous faire ?",
            [
              { text: "Annuler", style: "cancel" },
              { text: "Prendre une photo", onPress: takePhoto },
              { text: "Choisir dans la galerie", onPress: pickImage },
            ],
            { cancelable: true }
          )
        }
      >
        {image ? (
          <Image
            source={{ uri: image }}
            resizeMode="cover"
            style={styles.image}
          />
        ) : (
          <Text style={{ color: "#999", textAlign: "center" }}>
            Appuyez pour ajouter une image
          </Text>
        )}
      </TouchableOpacity>
      <Button
        title="Ajouter"
        onPress={() =>
          console.log(`Commentaire : ${comment}\n Image : ${image}`)
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "80%",
  },
  label: {
    fontWeight: "bold",
    fontSize: 16,
    alignSelf: "flex-start",
    marginLeft: "10%",
  },
  input: {
    height: 100,
    borderColor: "gray",
    borderWidth: 1,
    marginBottom: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    width: "80%",
    borderRadius: 6,
  },
  imageContainer: {
    marginTop: 20,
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
    marginTop: 20,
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
  image: {
    width: 200,
    height: 200,
  },
});
