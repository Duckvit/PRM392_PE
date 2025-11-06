# Pokémon App

A React Native Expo mobile application that fetches Pokémon data from PokéAPI, displays it to users, and provides an offline-first experience with local caching and favorites functionality.

## Features

- **List Screen**: Displays Pokémon with search and category filters
- **Detail Screen**: Shows complete Pokémon details with favorite toggle
- **Favorites Screen**: Displays favorited Pokémon with search and filters
- **Offline Support**: All data is cached locally for offline access
- **Real-time Updates**: Favorites list updates automatically

## Setup Instructions

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Start the Expo development server:**

   ```bash
   npm start
   ```

3. **Run on your device:**
   - Install the Expo Go app on your iOS or Android device
   - Scan the QR code displayed in the terminal or browser
   - Or press `i` for iOS simulator or `a` for Android emulator

## Project Structure

```
.
├── App.js                 # Main app entry point with navigation
├── screens/
│   ├── ListScreen.js      # Home screen with Pokémon list
│   ├── DetailScreen.js    # Pokémon detail screen
│   └── FavoritesScreen.js # Favorites screen
├── services/
│   ├── api.js            # PokéAPI integration
│   └── database.js        # Local storage and caching
├── constants/
│   └── app.js            # App constants (title, etc.)
├── package.json
└── app.json
```

## App Title

Update the app title in `constants/app.js`:

```javascript
export const APP_TITLE = "Your Name - SE123456";
```

Replace "Your Name" and "SE123456" with your actual name and student ID.

## Technologies Used

- React Native
- Expo
- React Navigation
- AsyncStorage (for local database)
- PokéAPI (https://pokeapi.co/)

## API

This app uses the PokéAPI (https://pokeapi.co/) - a free, open-source RESTful API for Pokémon data.
