# Plan de Test - StrasCode Mobile

## Vue d'ensemble

Ce document présente le plan de test détaillé de l'application mobile StrasCode, incluant tous les tests unitaires et d'intégration.

**Technologies utilisées:**
- Framework de test: Jest + Jest-Expo
- Tests de composants: @testing-library/react-native
- Framework mobile: React Native avec Expo
- Navigation: Expo Router
- Stockage local: AsyncStorage
- Carte: MapLibre React Native
- Coverage minimum: 80% global

**Statistiques des tests:**
- **14 fichiers de tests** couvrant l'application
- **Plus de 130 cas de test** au total
- **4 catégories de tests**: API, App (Écrans), Components, Utils

---

## Table des matières

1. [Tests API (api/api.test.ts)](#1-tests-api-apiapitestts)
2. [Tests Utilitaires (utils/utils.test.ts)](#2-tests-utilitaires-utilsutilstestts)
3. [Tests Types (utils/types.test.ts)](#3-tests-types-utilstypestestts)
4. [Tests Écran Accueil (app/index.test.tsx)](#4-tests-écran-accueil-appindextesttsx)
5. [Tests Écran Intérêts (app/interests.test.tsx)](#5-tests-écran-intérêts-appintereststesttsx)
6. [Tests Écran Planning (app/schedule.test.tsx)](#6-tests-écran-planning-appscheduletesttsx)
7. [Tests Écran Échange de Données (app/exchange_data.test.tsx)](#7-tests-écran-échange-de-données-appexchange_datatesttsx)
8. [Tests Réception Données (app/receive_data.test.tsx)](#8-tests-réception-données-appreceive_datatesttsx)
9. [Tests Envoi Données (app/send_data.test.tsx)](#9-tests-envoi-données-appsend_datatesttsx)
10. [Tests Réception Planning Équipe (app/receive_team_schedule.test.tsx)](#10-tests-réception-planning-équipe-appreceive_team_scheduletesttsx)
11. [Tests Composant AddMarker (components/AddMarker.test.tsx)](#11-tests-composant-addmarker-componentsaddmarkertesttsx)
12. [Tests Composant Map (components/Map.test.tsx)](#12-tests-composant-map-componentsmaptesttsx)
13. [Tests Composant MarkerGeometryDetails (components/MarkerGeometryDetails.test.tsx)](#13-tests-composant-markergeometrydetails-componentsmarkergeometrydetailstesttsx)
14. [Tests Composant OpenMapButton (components/OpenMapButton.test.tsx)](#14-tests-composant-openmapbutton-componentsopenmapbuttontesttsx)
15. [Tests Composant ScheduleItem (components/ScheduleItem.test.tsx)](#15-tests-composant-scheduleitem-componentsscheduleitemtesttsx)

---

## Résumé par Module

| Module | Fichier | Nb Tests | Criticité | Description |
|--------|---------|----------|-----------|-------------|
| API | api.test.ts | 35+ | 🔴 Haute | Fonctions API, stockage, synchronisation réseau |
| Utilitaires | utils.test.ts | 25+ | 🔴 Haute | Validation QR code, formatage GeoJSON, mesures de sécurité |
| Types | types.test.ts | 4 | 🟢 Basse | Validation des structures de types TypeScript |
| Écran Accueil | index.test.tsx | 22 | 🔴 Haute | Carte interactive, marqueurs, géométries |
| Écran Intérêts | interests.test.tsx | 9 | 🟡 Moyenne | Liste des points d'intérêt et mesures |
| Écran Planning | schedule.test.tsx | 10 | 🟡 Moyenne | Affichage du planning des mesures |
| Échange Données | exchange_data.test.tsx | 4 | 🟡 Moyenne | Navigation vers synchronisation |
| Réception Données | receive_data.test.tsx | 8 | 🔴 Haute | Scan QR code et réception projet |
| Envoi Données | send_data.test.tsx | 8 | 🔴 Haute | Scan QR code et envoi points d'intérêt |
| Réception Planning | receive_team_schedule.test.tsx | 8 | 🔴 Haute | Scan QR code et réception planning équipe |
| AddMarker | AddMarker.test.tsx | 15 | 🟡 Moyenne | Création de points d'intérêt avec images |
| Map | Map.test.tsx | 20 | 🔴 Haute | Affichage carte, marqueurs, géométries |
| MarkerGeometryDetails | MarkerGeometryDetails.test.tsx | 18 | 🟡 Moyenne | Détails marqueurs et navigation |
| OpenMapButton | OpenMapButton.test.tsx | 10 | 🟢 Basse | Navigation GPS externe |
| ScheduleItem | ScheduleItem.test.tsx | 12 | 🟡 Moyenne | Affichage entrée planning avec timer |

**Légende criticité:**
- 🔴 **Haute**: Fonctionnalités critiques affectant le cœur métier
- 🟡 **Moyenne**: Fonctionnalités importantes mais non bloquantes
- 🟢 **Basse**: Fonctionnalités secondaires ou utilitaires

---

## 1. Tests API (api/api.test.ts)

### 1.1 Description
Tests des fonctions API de l'application, incluant la gestion des points d'intérêt, mesures de sécurité, géométries et opérations réseau.

### 1.2 Environnement de Test
- **Framework**: Jest + Jest-Expo
- **Mocks**: AsyncStorage, fetch global
- **Stockage**: AsyncStorage (mocké)

### 1.3 Fonctions Testées

#### Interest Points (Points d'intérêt)

| # | Nom du Test | Description | Données d'Entrée | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|------------------|-----------------|
| 1.1 | Liste vide par défaut | Vérifie le retour vide sans données | Aucune | Tableau vide | `points === []` |
| 1.2 | Stockage et récupération | Sauvegarde et lit des points | `InterestPoint[]` | Points identiques | Points sauvegardés = points récupérés |
| 1.3 | Création avec ID/order auto | Génère ID et order automatiquement | Point sans id | Point avec id et order=1 | `id` défini, `order === 1` |
| 1.4 | Calcul order avec existants | Incrémente order correctement | Point existant order=1 | Nouveau point order=2 | `newPoint.order === 2` |
| 1.5 | Suppression par ID | Supprime et réordonne | ID à supprimer | Liste sans le point | `length - 1`, réordonnement OK |

#### Security Measures (Mesures de sécurité)

| # | Nom du Test | Description | Données d'Entrée | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|------------------|-----------------|
| 1.6 | Stockage et récupération | Sauvegarde et lit des mesures | `SecurityMeasure[]` | Mesures identiques | Mesures sauvegardées = récupérées |
| 1.7 | Liste vide par défaut | Vérifie le retour vide | Aucune | Tableau vide | `measures === []` |

#### Project Geometry (Géométries du projet)

| # | Nom du Test | Description | Données d'Entrée | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|------------------|-----------------|
| 1.8 | Récupération géométries | Lit les géométries stockées | Géométries en storage | Géométries identiques | Données parsées correctement |
| 1.9 | Liste vide par défaut | Vérifie le retour vide | Aucune | Tableau vide | `geometry === []` |

#### Geometry Formatting (Formatage GeoJSON)

| # | Nom du Test | Description | Données d'Entrée | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|------------------|-----------------|
| 1.10 | Conversion polygon GeoJSON | Convertit et ferme le polygone | Polygon ouvert | GeoJSON avec polygon fermé | Premier point = dernier point |
| 1.11 | Géométries vides | Gère tableau vide | `[]` | FeatureCollection vide | `features.length === 0` |
| 1.12 | Styles par défaut | Applique styles par défaut | Style vide | Styles par défaut appliqués | `fillColor === '#000000'` |
| 1.13 | Conversion ligne GeoJSON | Convertit polyline | Ligne | LineString GeoJSON | `type === 'LineString'` |

#### Marker Reordering (Réordonnancement)

| # | Nom du Test | Description | Données d'Entrée | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|------------------|-----------------|
| 1.14 | Réordonnement mesures seules | Réordonne sans points d'intérêt | Mesures uniquement | Orders séquentiels | `order` de 1 à N |
| 1.15 | Réordonnement mixte | Réordonne points et mesures | Points + mesures | Orders cohérents | Tous orders corrects |

#### Network Operations (Opérations réseau)

| # | Nom du Test | Description | Données d'Entrée | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|------------------|-----------------|
| 1.16 | Test import service OK | Teste connexion réussie | IP valide | URL de connexion | `result === 'http://IP:port'` |
| 1.17 | Test import service KO | Teste connexion échouée | IP invalide | null | `result === null` |
| 1.18 | Test multiple IPs | Teste plusieurs IPs | Liste IPs | Première IP valide | Retourne première IP fonctionnelle |
| 1.19 | Récupération projet OK | Télécharge données projet | URL + projectId | true + données sauvées | Géométries et projet stockés |
| 1.20 | Récupération projet KO | Échec téléchargement | URL invalide | false | `result === false` |
| 1.21 | Envoi points OK | Upload points d'intérêt | Points + URL | true + storage vidé | Storage cleared après succès |
| 1.22 | Envoi points KO | Échec upload | Erreur réseau | false | `result === false` |

#### Team Schedule (Planning équipe)

| # | Nom du Test | Description | Données d'Entrée | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|------------------|-----------------|
| 1.23 | Récupération planning OK | Télécharge planning équipe | URL + teamId | true + mesures stockées | Mesures avec order assigné |
| 1.24 | Récupération planning KO | Échec téléchargement | URL invalide | false | `result === false` |
| 1.25 | Planning avec polylines | Gère positions polyline | Positions array | Positions swappées | Coordonnées inversées x/y |

### 1.4 Scope
✅ **Inclus:**
- CRUD points d'intérêt
- CRUD mesures de sécurité
- Formatage GeoJSON
- Opérations réseau (fetch)
- Réordonnancement après suppression
- Gestion du stockage local

❌ **Hors Scope:**
- Tests de performance réseau
- Tests offline avancés
- Synchronisation de conflits

---

## 2. Tests Utilitaires (utils/utils.test.ts)

### 2.1 Description
Tests des fonctions utilitaires incluant la validation des données QR code, la vérification de projet et le formatage des données.

### 2.2 Environnement de Test
- **Framework**: Jest
- **Mocks**: AsyncStorage
- **Fonctions**: verifieQRCodeData, rightProject, formatProjectGeometryToGeoJSON, formatSecurityMeasures

### 2.3 Fonctions Testées

#### verifieQRCodeData (Validation QR Code)

| # | Nom du Test | Description | Données d'Entrée | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|------------------|-----------------|
| 2.1 | QR code valide | Vérifie données complètes | `{ ipAddresses, port, projectId }` | true | Validation réussie |
| 2.2 | JSON invalide | Rejette JSON malformé | String non-JSON | false | Erreur de parsing |
| 2.3 | ipAddresses manquant | Rejette sans IPs | Sans ipAddresses | false | Champ requis manquant |
| 2.4 | ipAddresses non-array | Rejette type invalide | ipAddresses string | false | Type invalide |
| 2.5 | ipAddresses avec non-string | Rejette valeurs invalides | `['192.168.1.1', 123]` | false | Valeur non-string |
| 2.6 | port manquant | Rejette sans port | Sans port | false | Champ requis manquant |
| 2.7 | port non-number | Rejette port string | `port: '3000'` | false | Type invalide |
| 2.8 | projectId manquant | Rejette sans projectId | Sans projectId | false | Champ requis manquant |
| 2.9 | projectId non-string | Rejette projectId number | `projectId: 123` | false | Type invalide |
| 2.10 | ipAddresses vide | Rejette tableau vide | `ipAddresses: []` | false | Tableau vide non autorisé |

#### rightProject (Vérification projet)

| # | Nom du Test | Description | Données d'Entrée | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|------------------|-----------------|
| 2.11 | IDs correspondent | Vérifie correspondance | ID stocké = ID fourni | true | Match réussi |
| 2.12 | IDs différents | Détecte différence | ID stocké ≠ ID fourni | false | Match échoué |
| 2.13 | Pas de projet stocké | Gère absence projet | Storage vide | false | Pas de projet |
| 2.14 | Erreur storage | Gère erreur AsyncStorage | Erreur mock | false | Gestion erreur gracieuse |

#### formatProjectGeometryToGeoJSON

| # | Nom du Test | Description | Données d'Entrée | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|------------------|-----------------|
| 2.15 | Polygon vers GeoJSON | Convertit avec fermeture | Polygon 3 points | GeoJSON fermé | Coords swappées, polygon fermé |
| 2.16 | Line vers GeoJSON | Convertit polyline | Line 2 points | LineString | `type === 'LineString'` |
| 2.17 | Array vide | Gère entrée vide | `[]` | FeatureCollection vide | `features === []` |
| 2.18 | Styles par défaut | Applique defaults | Style vide `{}` | Styles complets | Tous styles définis |
| 2.19 | Polygon déjà fermé | Ne duplique pas | Polygon fermé | 4 points (pas 5) | Pas de duplication |
| 2.20 | Géométries multiples | Gère plusieurs types | Polygon + Line | 2 features | Types corrects |

#### formatSecurityMeasures

| # | Nom du Test | Description | Données d'Entrée | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|------------------|-----------------|
| 2.21 | Formatage basique | Formate avec order | Mesures brutes | Mesures avec order | Order 1 à N |
| 2.22 | Array vide | Gère entrée vide | `[]` | `[]` | Tableau vide |
| 2.23 | Swap coordonnées | Inverse x/y | Position `{x, y}` | Position swappée | `newPos.x = oldPos.y` |
| 2.24 | Order séquentiel | Numérote correctement | 3 mesures | Orders 1, 2, 3 | Séquence correcte |
| 2.25 | Positions polyline | Gère array positions | `pos: [{x,y}, {x,y}]` | Toutes positions swappées | Array complet traité |

### 2.4 Scope
✅ **Inclus:**
- Validation complète des données QR code
- Vérification de correspondance projet
- Conversion géométries vers GeoJSON
- Formatage des mesures de sécurité
- Gestion des erreurs

❌ **Hors Scope:**
- Validation avancée des coordonnées GPS
- Calculs géospatiaux complexes

---

## 3. Tests Types (utils/types.test.ts)

### 3.1 Description
Tests de validation des structures de types TypeScript utilisées dans l'application.

### 3.2 Types Testés

| # | Nom du Test | Description | Type Testé | Assertions Clés |
|---|------------|-------------|------------|-----------------|
| 3.1 | Structure InterestPoint | Valide les champs requis | InterestPoint | id, lat, lng, title, comment, images |
| 3.2 | Structure SecurityMeasure | Valide mesure complète | SecurityMeasure | equipment, pos, installDate, uninstallDate |
| 3.3 | Structure People | Valide personne | People | id, firstName, lastName, email |
| 3.4 | Structure Team | Valide équipe | Team | id, number, name, members[] |

### 3.3 Scope
✅ **Inclus:**
- Validation des interfaces TypeScript
- Vérification des types de champs

❌ **Hors Scope:**
- Validation runtime des données

---

## 4. Tests Écran Accueil (app/index.test.tsx)

### 4.1 Description
Tests de l'écran principal affichant la carte interactive avec les marqueurs et géométries du projet.

### 4.2 Environnement de Test
- **Framework**: Jest + @testing-library/react-native
- **Mocks**: expo-router, expo-location, expo-asset, API functions, composants

### 4.3 Tests Réalisés

#### Rendu et Initialisation

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 4.1 | Rendu sans crash | Le composant s'affiche | Pas d'erreur | `expect(() => render()).not.toThrow()` |
| 4.2 | Assets non chargés | Retourne null si pas d'assets | Rendu vide | `children.length === 0` |
| 4.3 | Demande permission | Demande localisation au mount | Permission demandée | `requestPermissions` appelé |
| 4.4 | Chargement points | Charge les points d'intérêt | API appelée | `getInterestPoints` appelé |
| 4.5 | Chargement mesures | Charge les mesures de sécurité | API appelée | `getSecurityMeasures` appelé |
| 4.6 | Chargement géométries | Charge les géométries | API appelée | `getProjectGeometry` appelé |

#### Permissions et Localisation

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 4.7 | Permission refusée | Gère refus permission | Pas de crash | Composant rendu |
| 4.8 | Localisation obtenue | Récupère position après permission | Position obtenue | `getCurrentPosition` appelé |

#### Interface Utilisateur

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 4.9 | Composant Map | Affiche le composant carte | Map visible | `testID='map-component'` présent |
| 4.10 | Info projet | Affiche nom du projet | Nom affiché | Texte du projet visible |
| 4.11 | Bouton poubelle | Affiche poubelle si points | Bouton présent | `icon6-trash` présent |
| 4.12 | Alerte suppression | Affiche confirmation suppression | Alert affiché | `Alert.alert` appelé |
| 4.13 | Bouton mode marqueur | Affiche switch mode | Bouton présent | `icon6-location-dot` présent |
| 4.14 | Bouton mode géométrie | Affiche switch géométries | Bouton présent | `icon6-shapes` présent |
| 4.15 | Bouton ajout | Affiche + si pas de mesures | Bouton présent | `icon6-plus` présent |
| 4.16 | Masque bouton ajout | Cache + si mesures de sécurité | Bouton absent | `icon6-plus` null |

#### Navigation entre Modes

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 4.17 | Switch mode géométrie | Passe en mode géométries | Mode changé | Details géométrie affichés |
| 4.18 | Switch mode marqueur | Passe en mode marqueurs | Mode changé | Details marqueur affichés |
| 4.19 | Mode création marqueur | Active création au + | Mode création | AddMarker affiché |
| 4.20 | Sélection premier point | Sélectionne auto premier point | Point sélectionné | MarkerGeometryDetails affiché |
| 4.21 | Sélection première géométrie | Sélectionne auto première géom | Géométrie sélectionnée | Details affichés |

### 4.4 Scope
✅ **Inclus:**
- Rendu de la carte
- Gestion des permissions
- Chargement des données
- Navigation entre modes
- Interactions boutons

❌ **Hors Scope:**
- Interactions directes avec la carte MapLibre
- Performance du rendu carte

---

## 5. Tests Écran Intérêts (app/interests.test.tsx)

### 5.1 Description
Tests de l'écran affichant la liste ordonnée des points d'intérêt et mesures de sécurité.

### 5.2 Tests Réalisés

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 5.1 | Rendu sans crash | Le composant s'affiche | Pas d'erreur | Pas d'exception |
| 5.2 | Texte chargement | Affiche "Chargement..." | Texte visible | `'Chargement...'` présent |
| 5.3 | Affiche points | Liste les points d'intérêt | Points visibles | Titres des points affichés |
| 5.4 | Affiche mesures | Liste les mesures de sécurité | Mesures visibles | Titres des mesures affichés |
| 5.5 | Tri par order | Affiche dans l'ordre | Ordre correct | Éléments triés par order |
| 5.6 | Appel getInterestPoints | Charge les points au mount | API appelée | Fonction appelée |
| 5.7 | Appel getSecurityMeasures | Charge les mesures au mount | API appelée | Fonction appelée |
| 5.8 | Données vides | Gère tableau vide | Pas de crash | Aucun élément affiché |
| 5.9 | Réponses null | Gère réponses null | Pas de crash | Aucun élément affiché |

### 5.3 Scope
✅ **Inclus:**
- Affichage de la liste
- Tri par ordre
- Chargement des données

❌ **Hors Scope:**
- Drag & drop (DraggableFlatList mocké)
- Mise à jour de l'ordre

---

## 6. Tests Écran Planning (app/schedule.test.tsx)

### 6.1 Description
Tests de l'écran affichant le planning des installations/désinstallations.

### 6.2 Tests Réalisés

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 6.1 | Rendu sans crash | Le composant s'affiche | Pas d'erreur | Pas d'exception |
| 6.2 | Message vide | Affiche message si vide | Message visible | `'Pas de planning disponible'` |
| 6.3 | Bouton récupération | Affiche bouton si vide | Bouton visible | `'Récupérer le planning'` |
| 6.4 | Navigation récupération | Navigue vers scan QR | Navigation effectuée | `push('/receive_team_schedule')` |
| 6.5 | Entrées installation | Affiche tâches install | Entrées visibles | `schedule-item-*-install` présents |
| 6.6 | Entrées désinstallation | Affiche tâches uninstall | Entrées visibles | `schedule-item-*-uninstall` présents |
| 6.7 | Tri par date | Trie du plus ancien au récent | Ordre correct | Dates croissantes |
| 6.8 | Install seul | N'affiche que install si uninstall=false | Pas d'uninstall | `uninstall` absent |
| 6.9 | Uninstall seul | N'affiche que uninstall si install=false | Pas d'install | `install` absent |
| 6.10 | Réponse null | Gère réponse null | Message vide | `'Pas de planning'` affiché |

### 6.3 Scope
✅ **Inclus:**
- Affichage du planning
- Filtrage install/uninstall
- Navigation vers récupération

❌ **Hors Scope:**
- Marquage des tâches complétées

---

## 7. Tests Écran Échange de Données (app/exchange_data.test.tsx)

### 7.1 Description
Tests de l'écran de menu pour la synchronisation des données.

### 7.2 Tests Réalisés

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 7.1 | Rendu sans crash | Affiche tous les boutons | Boutons visibles | Titre + 3 boutons |
| 7.2 | Navigation envoi | Navigue vers send_data | Navigation OK | `push('/send_data')` |
| 7.3 | Navigation réception | Navigue vers receive_data | Navigation OK | `push('/receive_data')` |
| 7.4 | Navigation planning | Navigue vers receive_team_schedule | Navigation OK | `push('/receive_team_schedule')` |

### 7.3 Scope
✅ **Inclus:**
- Affichage des options
- Navigation vers chaque écran

---

## 8. Tests Réception Données (app/receive_data.test.tsx)

### 8.1 Description
Tests de l'écran de scan QR code pour recevoir les données du projet.

### 8.2 Environnement de Test
- **Mocks**: expo-camera, API functions, utils, Alert

### 8.3 Tests Réalisés

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 8.1 | Rendu sans crash | Le composant s'affiche | Pas d'erreur | Pas d'exception |
| 8.2 | Demande permission caméra | Demande accès caméra | Permission demandée | `requestPermission` appelé |
| 8.3 | QR code invalide | Affiche erreur si QR invalide | Alert erreur | Alert `'QR code non valide'` |
| 8.4 | Connexion échouée | Affiche erreur connexion | Alert erreur | Alert `'Erreur de connexion'` |
| 8.5 | Réception réussie | Confirme réception données | Alert succès | Alert `'Succès'` |
| 8.6 | Réception échouée | Affiche erreur réception | Alert erreur | Alert `'Erreur'` |
| 8.7 | QR code vide | Gère absence de données | Alert erreur | Alert `'Aucune donnée'` |
| 8.8 | Données nativeEvent | Gère format nativeEvent | Traitement OK | `getProjectData` appelé |

### 8.4 Scope
✅ **Inclus:**
- Scan QR code
- Validation des données
- Réception du projet
- Gestion des erreurs

---

## 9. Tests Envoi Données (app/send_data.test.tsx)

### 9.1 Description
Tests de l'écran de scan QR code pour envoyer les points d'intérêt.

### 9.2 Tests Réalisés

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 9.1 | Rendu sans crash | Le composant s'affiche | Pas d'erreur | Pas d'exception |
| 9.2 | Demande permission caméra | Demande accès caméra | Permission demandée | `requestPermission` appelé |
| 9.3 | Aucun point à envoyer | Affiche alerte si vide | Alert info | Alert `'Aucun point'` |
| 9.4 | QR code invalide | Affiche erreur si QR invalide | Alert erreur | Alert `'QR code non valide'` |
| 9.5 | Connexion échouée | Affiche erreur connexion | Alert erreur | Alert `'Erreur de connexion'` |
| 9.6 | Mauvais projet | Affiche erreur projet | Alert erreur | Alert `'Erreur de projet'` |
| 9.7 | Envoi réussi | Confirme envoi données | Alert succès | Alert `'Succès'` |
| 9.8 | Envoi échoué | Affiche erreur envoi | Alert erreur | Alert `'Erreur'` |

### 9.3 Scope
✅ **Inclus:**
- Scan QR code
- Validation projet correspondant
- Envoi des points d'intérêt
- Gestion des erreurs

---

## 10. Tests Réception Planning Équipe (app/receive_team_schedule.test.tsx)

### 10.1 Description
Tests de l'écran de scan QR code pour recevoir le planning d'équipe.

### 10.2 Tests Réalisés

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 10.1 | Rendu sans crash | Le composant s'affiche | Pas d'erreur | Pas d'exception |
| 10.2 | Demande permission caméra | Demande accès caméra | Permission demandée | `requestPermission` appelé |
| 10.3 | QR code invalide | Affiche erreur si QR invalide | Alert erreur | Alert `'QR code non valide'` |
| 10.4 | Connexion échouée | Affiche erreur connexion | Alert erreur | Alert `'Erreur de connexion'` |
| 10.5 | Réception réussie | Confirme réception planning | Alert succès | Alert `'Succès'` |
| 10.6 | Réception échouée | Affiche erreur réception | Alert erreur | Alert `'Erreur'` |
| 10.7 | QR code vide | Gère absence de données | Alert erreur | Alert `'Aucune donnée'` |
| 10.8 | Données nativeEvent | Gère format nativeEvent | Traitement OK | `getTeamSchedule` appelé |

---

## 11. Tests Composant AddMarker (components/AddMarker.test.tsx)

### 11.1 Description
Tests du composant de création de point d'intérêt avec formulaire et gestion d'images.

### 11.2 Environnement de Test
- **Mocks**: API saveInterestPoint, expo-image-picker, Alert

### 11.3 Tests Réalisés

#### Rendu

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 11.1 | Instruction sans location | Affiche instruction si pas de click | Texte instruction | `'Appuyez sur la carte'` |
| 11.2 | Formulaire avec location | Affiche formulaire si click | Champs visibles | Titre, Commentaire, bouton Ajouter |

#### Saisie

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 11.3 | Mise à jour titre | Met à jour le state titre | Titre modifié | `input.value === 'Test'` |
| 11.4 | Mise à jour commentaire | Met à jour le state commentaire | Commentaire modifié | `input.value === 'Comment'` |

#### Images

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 11.5 | Options ajout image | Affiche choix photo/galerie | Alert options | 3 options dans Alert |
| 11.6 | Ajout depuis galerie | Lance ImagePicker galerie | Picker lancé | `launchImageLibraryAsync` appelé |
| 11.7 | Ajout depuis caméra | Lance ImagePicker caméra | Picker lancé | `launchCameraAsync` appelé |
| 11.8 | Annulation utilisateur | Gère annulation | Pas d'image ajoutée | Images array inchangé |

#### Sauvegarde

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 11.9 | Sauvegarde complète | Sauve point avec toutes données | API appelée | `saveInterestPoint` avec données |
| 11.10 | Reset formulaire | Vide le formulaire après save | Champs vides | `title === ''`, `comment === ''` |
| 11.11 | Callback appelé | Appelle handleSavePoint | Callback exécuté | `handleSavePoint` appelé |
| 11.12 | Titre/commentaire vides | Permet sauvegarde sans titre | Sauvegarde OK | Point créé avec strings vides |
| 11.13 | Images multiples | Gère plusieurs images | Images stockées | Array avec toutes images |

### 11.4 Scope
✅ **Inclus:**
- Formulaire de création
- Sélection d'images (caméra/galerie)
- Sauvegarde du point

❌ **Hors Scope:**
- Suppression d'images individuelles
- Édition d'images

---

## 12. Tests Composant Map (components/Map.test.tsx)

### 12.1 Description
Tests du composant carte MapLibre affichant marqueurs et géométries.

### 12.2 Environnement de Test
- **Mocks**: MapLibre React Native, expo-asset, SVG icons, utils

### 12.3 Tests Réalisés

#### Rendu

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 12.1 | Rendu sans crash | Le composant s'affiche | Pas d'erreur | Composant défini |
| 12.2 | Props acceptées | Accepte toutes les props | Pas d'erreur | Pas d'exception |
| 12.3 | MapView rendu | Affiche le composant carte | Carte visible | `testID='map-view'` présent |
| 12.4 | Assets non chargés | Retourne null si pas d'assets | Rendu null | MapView absent |

#### Localisation

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 12.5 | UserLocation avec permission | Affiche position si autorisé | Position visible | `testID='user-location'` présent |
| 12.6 | UserLocation sans permission | Cache position si non autorisé | Position cachée | `user-location` absent |

#### Marqueurs

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 12.7 | Marqueurs points d'intérêt | Affiche les marqueurs | Marqueurs visibles | PointAnnotation pour chaque point |
| 12.8 | Icône marqueur standard | Affiche emoji 📍 | Emoji visible | `'📍'` présent |
| 12.9 | Marqueur mesure sécurité | Affiche avec icône SVG | Icône SVG visible | `svg-icon-vauban` présent |
| 12.10 | Array marqueurs vide | Gère liste vide | Pas de marqueurs | Aucune annotation |

#### Géométries

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 12.11 | ShapeSource avec géométries | Affiche source de forme | Source visible | `testID='shape-source'` présent |
| 12.12 | ShapeSource null | Cache si géométries null | Source absente | `shape-source` absent |
| 12.13 | ShapeSource vide | Cache si array vide | Source absente | `shape-source` absent |
| 12.14 | Appel formatGeoJSON | Appelle fonction formatage | Fonction appelée | `formatProjectGeometryToGeoJSON` appelé |
| 12.15 | Layers rendus | Affiche FillLayer et LineLayer | Layers visibles | `fill-layer`, `line-layer` présents |

#### Mode Création

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 12.16 | Marqueur position cliquée | Affiche ❌ en mode création | Emoji visible | `'❌'` présent |
| 12.17 | Pas de marqueur hors mode | Cache ❌ hors mode création | Emoji absent | `'❌'` absent |
| 12.18 | Pas de marqueur sans location | Cache si pas de click | Emoji absent | `'❌'` absent |

#### Props

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 12.19 | Différents modes | Accepte tous les modes | Pas d'erreur | markers, geometries, create_marker OK |
| 12.20 | Props optionnelles | Gère props null/undefined | Pas d'erreur | location, selectedPoint null OK |

---

## 13. Tests Composant MarkerGeometryDetails (components/MarkerGeometryDetails.test.tsx)

### 13.1 Description
Tests du composant affichant les détails d'un marqueur ou d'une géométrie sélectionnée.

### 13.2 Tests Réalisés

#### Mode Marqueurs

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 13.1 | Affichage titre | Affiche titre du point | Titre visible | `'Test Point'` présent |
| 13.2 | Titre par défaut | Affiche "Point N" si pas de titre | Point N visible | `'Point 1'` présent |
| 13.3 | Bouton suppression | Affiche bouton pour points | Bouton présent | `testID='delete-button'` présent |
| 13.4 | Suppression appelée | Appelle callback suppression | Callback exécuté | `handleDeletePoint('id')` appelé |
| 13.5 | Pas de suppression mesures | Cache bouton pour mesures sécurité | Bouton absent | `delete-button` absent |
| 13.6 | Détails mesure | Affiche infos mesure sécurité | Infos visibles | Équipement, dates affichés |
| 13.7 | Équipement null | Gère equipment manquant | N/A affiché | `'N/A'` présent |
| 13.8 | Formatage dates | Formate dates correctement | Dates formatées | Format `dd/mm` |

#### Mode Géométries

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 13.9 | Affichage géométrie | Affiche détails géométrie | Commentaire visible | `'Test Geometry'` présent |
| 13.10 | Pas de suppression | Cache bouton en mode géométrie | Bouton absent | `delete-button` absent |

#### Navigation

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 13.11 | Bouton précédent | Appelle handlePrevious | Callback exécuté | `handlePrevious` appelé |
| 13.12 | Bouton suivant | Appelle handleNext | Callback exécuté | `handleNext` appelé |

#### Cas limites

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 13.13 | Point null | Gère selectedPoint null | Navigation visible | Boutons nav présents, pas de détails |
| 13.14 | Géométrie null | Gère selectedGeometry null | Pas de détails | `'Test Geometry'` absent |
| 13.15 | Commentaire vide | Gère commentaire vide | Pas de crash | Rendu OK |
| 13.16 | Position polyline | Calcule centre polyline | Pas de crash | Position affichée |
| 13.17 | Sans date désinstallation | Gère uninstallDate null | Pas de crash | Rendu OK |
| 13.18 | ID vide | Appelle delete avec ID vide | Callback appelé | `handleDeletePoint('')` |

---

## 14. Tests Composant OpenMapButton (components/OpenMapButton.test.tsx)

### 14.1 Description
Tests du bouton de navigation vers l'application de cartes native.

### 14.2 Environnement de Test
- **Mocks**: Linking, Platform

### 14.3 Tests Réalisés

#### Rendu

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 14.1 | Rendu bouton | Affiche le bouton | Bouton visible | `testID='open-map-button'` présent |

#### Navigation iOS

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 14.2 | URL iOS Maps | Ouvre avec URL iOS | URL correcte | `maps:?daddr=lat,lng&dirflg=d&t=m` |
| 14.3 | Coordonnées custom iOS | Gère différentes coordonnées | URL avec coords | Coords dans URL |

#### Navigation Android

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 14.4 | URL Google Maps | Ouvre avec URL Android | URL correcte | `google.navigation:q=lat,lng&mode=d` |
| 14.5 | Coordonnées custom Android | Gère différentes coordonnées | URL avec coords | Coords dans URL |

#### Gestion d'erreurs

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 14.6 | Erreur Linking | Log erreur si échec | Erreur loggée | `console.error` appelé |
| 14.7 | Pas de crash | Ne crash pas si erreur | Pas d'exception | Pas de throw |

#### Cas limites

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 14.8 | Coordonnées zéro | Gère lat=0, lng=0 | URL avec 0,0 | `daddr=0,0` |
| 14.9 | Coordonnées négatives | Gère coordonnées négatives | URL correcte | Coords négatives dans URL |

---

## 15. Tests Composant ScheduleItem (components/ScheduleItem.test.tsx)

### 15.1 Description
Tests du composant d'affichage d'une entrée de planning avec gestion du temps.

### 15.2 Environnement de Test
- **Mocks**: theme, utils, openMapButon
- **Timers**: Jest fake timers

### 15.3 Tests Réalisés

#### Rendu

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 15.1 | Entrée installation | Affiche correctement install | Texte visible | `'Installation'`, titre, commentaire |
| 15.2 | Entrée désinstallation | Affiche correctement uninstall | Texte visible | `'Désinstallation'` présent |
| 15.3 | Date null | Affiche "Non définie" | Texte visible | `'Non définie'` présent |
| 15.4 | Commentaire vide | N'affiche pas commentaire vide | Commentaire absent | Texte commentaire absent |
| 15.5 | Unité singulière | Affiche "unité" si count=1 | Singulier | `'1 unité'` (pas unités) |

#### Styles selon le temps

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 15.6 | Futur (>10min) | Style grisé pour futur lointain | Couleur muted | `color: '#9ca3af'` |
| 15.7 | Proche (<10min) | Style orange pour imminent | Couleur orange | `color: '#f97316'` |
| 15.8 | Passé | Style rouge gras pour passé | Couleur rouge | `color: '#fb2c36'`, `fontWeight: 'bold'` |

#### Timer

| # | Nom du Test | Description | Résultat Attendu | Assertions Clés |
|---|------------|-------------|------------------|-----------------|
| 15.9 | Mise à jour style | Update quand temps change | Nouveau style | Style orange après avance temps |
| 15.10 | Transition vers rouge | Devient rouge quand passé | Style rouge | Couleur change vers rouge |

---

## Annexe : Configuration Globale

### Technologies
- **Langage**: TypeScript
- **Runtime**: React Native avec Expo
- **Framework de test**: Jest + Jest-Expo
- **Tests composants**: @testing-library/react-native
- **Navigation**: Expo Router
- **Stockage**: @react-native-async-storage/async-storage
- **Carte**: @maplibre/maplibre-react-native
- **Caméra**: expo-camera
- **Images**: expo-image-picker
- **Localisation**: expo-location

### Scripts de Test
```bash
# Exécuter tous les tests
npm test

# Mode watch
npm run test:watch

# Avec couverture
npm run test:coverage
```

### Couverture de Code Attendue
- **Minimum global**: 80%
- **Composants critiques**: 90%+
- **Fonctions API**: 95%+

### Conventions de Nommage
- Fichiers de test: `*.test.ts` ou `*.test.tsx`
- Dossier: `tests/` avec sous-dossiers `api/`, `app/`, `components/`, `utils/`
- Descriptions en anglais avec pattern: `should + expected behavior`

### Stratégie de Mocking
- **AsyncStorage**: Toujours mocké pour l'isolation
- **expo-***: Mockés pour éviter les dépendances natives
- **MapLibre**: Mocké avec composants React simples
- **fetch**: Mocké globalement pour les tests réseau
- **Alert**: Mocké pour vérifier les appels

### Structure des Tests
```
tests/
├── api/
│   └── api.test.ts           # Tests des fonctions API
├── app/
│   ├── index.test.tsx        # Tests écran accueil
│   ├── interests.test.tsx    # Tests écran intérêts
│   ├── schedule.test.tsx     # Tests écran planning
│   ├── exchange_data.test.tsx
│   ├── receive_data.test.tsx
│   ├── send_data.test.tsx
│   └── receive_team_schedule.test.tsx
├── components/
│   ├── AddMarker.test.tsx
│   ├── Map.test.tsx
│   ├── MarkerGeometryDetails.test.tsx
│   ├── OpenMapButton.test.tsx
│   └── ScheduleItem.test.tsx
└── utils/
    ├── utils.test.ts
    └── types.test.ts
```

---

**Date de création**: 14 janvier 2026  
**Version**: 1.0  
**Auteur**: Équipe StrasCode Mobile
