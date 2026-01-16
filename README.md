# StrasEvent Mobile 📱

Application mobile React Native pour la gestion des événements et la sécurisation des parcours dans le cadre du projet StrasCode.

## 📋 Description

StrasEvent Mobile est une application compagnon permettant aux équipes terrain de :
- **Visualiser** les projets sur une carte interactive
- **Créer** des points d'intérêt avec photos et commentaires
- **Consulter** les mesures de sécurité à installer/désinstaller
- **Synchroniser** les données avec le serveur StrasCode via QR codes
- **Naviguer** vers les points d'intervention avec l'application GPS native

## 🚀 Technologies

| Technologie | Version | Description |
|-------------|---------|-------------|
| React Native | 0.81.5 | Framework mobile cross-platform |
| Expo | 54.0.23 | Plateforme de développement React Native |
| TypeScript | 5.9.2 | Typage statique JavaScript |
| Expo Router | 6.0.14 | Navigation basée sur les fichiers |
| MapLibre React Native | 10.4.0 | Affichage de cartes hors-ligne |
| AsyncStorage | 2.2.0 | Stockage local persistant |
| Jest | 29.7.0 | Framework de tests |

## 📁 Structure du projet

```
sc_mobile/
├── app/                          # Écrans de l'application (Expo Router)
│   ├── (tabs)/                   # Navigation par onglets
│   │   ├── (home)/               # Onglet carte principale
│   │   ├── (interests)/          # Onglet liste des points
│   │   └── (schedule)/           # Onglet planning
│   ├── exchange_data.tsx         # Menu synchronisation
│   ├── receive_data.tsx          # Réception données projet
│   ├── send_data.tsx             # Envoi points d'intérêt
│   └── receive_team_schedule.tsx # Réception planning équipe
├── components/                   # Composants réutilisables
│   ├── AddMarker.tsx             # Formulaire ajout point
│   ├── Map.tsx                   # Carte MapLibre
│   ├── MarkerGeometryDetails.tsx # Détails point/géométrie
│   ├── OpenMapButton.tsx         # Bouton navigation GPS
│   └── ScheduleItem.tsx          # Élément du planning
├── assets/                       # Ressources statiques
│   ├── tiles/                    # Tuiles cartographiques (.mbtiles)
│   └── measures/                 # Icônes équipements (SVG)
├── tests/                        # Tests unitaires et d'intégration
│   ├── api/                      # Tests API
│   ├── app/                      # Tests écrans
│   ├── components/               # Tests composants
│   └── utils/                    # Tests utilitaires
├── api.ts                        # Fonctions API et stockage
├── utils.ts                      # Fonctions utilitaires
├── types.ts                      # Types TypeScript
└── theme.ts                      # Thème et styles globaux
```

## ⚙️ Installation

### Installation de l'application
Installez l'application Expo Go depuis le [StrasEvent - StrasCode](https://expo.dev/accounts/strascode/projects/sc_mobile/builds/d64c18a2-b00e-4312-8474-99b249a54fd6).

### Installation de l'environnement de développement

#### Prérequis

- Node.js >= 18.x
- npm ou yarn
- Expo CLI (`npm install -g expo-cli`)
- Android Studio (pour Android) ou Xcode (pour iOS)

#### Installation des dépendances

```bash
# Cloner le repository
git clone <repository-url>
cd sc_mobile

# Installer les dépendances
npm install
```

#### Configuration

1. **Tuiles cartographiques** : Placez votre fichier `.mbtiles` dans `assets/tiles/`
2. **Configuration Expo** : Vérifiez les paramètres dans `app.json`

## 🏃 Lancement

### Prebuild (requis)

L'application utilise des modules natifs (MapLibre, expo-camera, etc.), un prebuild est donc nécessaire avant le premier lancement :

```bash
# Générer les projets natifs Android et iOS
npx expo prebuild

# Ou pour une plateforme spécifique
npx expo prebuild --platform android
npx expo prebuild --platform ios
```

### Mode développement

```bash
# Lancer sur Android (compile et installe)
npm run android

# Lancer sur iOS (compile et installe)
npm run ios

# Démarrer uniquement le serveur Metro (après installation)
npm start
```

> ⚠️ **Note** : Les commandes `npm run android` et `npm run ios` effectuent automatiquement le prebuild si nécessaire.

### Build de production

```bash
# Build Android (APK/AAB)
eas build --platform android

# Build iOS
eas build --platform ios
```

## 🧪 Tests

```bash
# Exécuter tous les tests
npm test

# Mode watch (développement)
npm run test:watch

# Avec rapport de couverture
npm run test:coverage
```

### Couverture des tests

- **15 fichiers de tests**
- **1200+ cas de test**
- **Couverture cible** : 77% minimum

Pour plus de détails, consultez le [Plan de Test](PLAN_DE_TEST.md).

## 📱 Fonctionnalités

### 🗺️ Carte Interactive
- Affichage hors-ligne avec tuiles MapLibre
- Marqueurs pour points d'intérêt et mesures de sécurité
- Géométries (polygones, polylignes) du projet
- Localisation GPS de l'utilisateur

### 📍 Points d'intérêt
- Création de points en tapant sur la carte
- Ajout de titre, commentaire et photos
- Liste ordonnée avec drag & drop
- Suppression de points

### 🔒 Mesures de sécurité
- Affichage des équipements à installer
- Icônes spécifiques par type d'équipement
- Dates d'installation/désinstallation
- Navigation GPS vers le point

### 📅 Planning
- Liste chronologique des interventions
- Indicateurs visuels selon l'urgence :
  - 🔘 Gris : futur (>10 min)
  - 🟠 Orange : imminent (<10 min)
  - 🔴 Rouge : en retard
- Mise à jour en temps réel

### 🔄 Synchronisation
- Scan de QR codes générés par le serveur
- Réception des données projet
- Envoi des points d'intérêt créés
- Réception du planning d'équipe

## 🔗 Communication avec le Backend

L'application communique avec le serveur StrasCode via HTTP :

| Endpoint | Méthode | Description |
|----------|---------|-------------|
| `/test` | GET | Test de connexion |
| `/projects/:id` | GET | Récupération données projet |
| `/push/:projectId` | POST | Envoi points d'intérêt |
| `/teams/:id/schedule` | GET | Récupération planning équipe |

La connexion s'établit via scan d'un QR code contenant :
- Adresses IP du serveur
- Port de connexion
- ID du projet ou de l'équipe

## 📄 Types de données

### InterestPoint
```typescript
{
  id: string;
  order: number;
  lat: number;
  lng: number;
  title: string;
  comment: string;
  images: string[];
}
```

### SecurityMeasure
```typescript
{
  id: string;
  title: string;
  pos: {x: number; y: number} | {x: number; y: number}[];
  equipment: Equipement;
  installDate: string | null;
  uninstallDate: string | null;
  equipmentCount: number;
  install: boolean;
  uninstall: boolean;
}
```

### Geometry
```typescript
{
  type: "polygon" | "line";
  data: {
    coordinates: number[][];
    style: { fillColor, color, weight, opacity, fillOpacity };
  };
  comment: string;
}
```

## 🛠️ Scripts disponibles

| Script | Description |
|--------|-------------|
| `npm start` | Démarre le serveur Expo |
| `npm run android` | Lance sur émulateur/appareil Android |
| `npm run ios` | Lance sur simulateur/appareil iOS |
| `npm run web` | Lance en mode web |
| `npm test` | Exécute les tests |
| `npm run test:watch` | Tests en mode watch |
| `npm run test:coverage` | Tests avec couverture |

## 📋 Permissions requises

### Android
- `CAMERA` - Prise de photos
- `ACCESS_FINE_LOCATION` - Localisation GPS
- `ACCESS_COARSE_LOCATION` - Localisation approximative

### iOS
- Camera Usage Description
- Location When In Use Description
- Photo Library Usage Description

**Équipe StrasCode** - 2026
