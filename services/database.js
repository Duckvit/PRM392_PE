import AsyncStorage from "@react-native-async-storage/async-storage";

const POKEMON_CACHE_KEY = "@pokemon_cache";
const FAVORITES_KEY = "@pokemon_favorites";

// Cache Pokémon list
export const cachePokemonList = async (pokemonList) => {
  try {
    await AsyncStorage.setItem(POKEMON_CACHE_KEY, JSON.stringify(pokemonList));
  } catch (error) {
    const errorMsg = error?.message || error?.toString() || "";
    if (errorMsg.includes("full") || errorMsg.includes("SQLITE_FULL")) {
      console.warn("Storage full, skipping list cache");
    } else {
      console.error("Error caching Pokémon list:", error);
    }
  }
};

// Get cached Pokémon list
export const getCachedPokemonList = async () => {
  try {
    const cached = await AsyncStorage.getItem(POKEMON_CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    console.error("Error getting cached Pokémon list:", error);
    return null;
  }
};

// Cache individual Pokémon details (only essential data to save space)
export const cachePokemonDetails = async (pokemonId, details) => {
  try {
    const key = `${POKEMON_CACHE_KEY}_${pokemonId}`;
    // Only cache essential data to prevent storage overflow
    const essentialData = {
      id: details.id,
      name: details.name,
      sprites: {
        front_default: details.sprites?.front_default || null,
      },
      types: details.types || [],
      height: details.height,
      weight: details.weight,
      base_experience: details.base_experience,
      stats: details.stats || [],
      abilities: details.abilities || [],
    };
    await AsyncStorage.setItem(key, JSON.stringify(essentialData));
  } catch (error) {
    // If storage is full, silently fail - we'll fetch from API when needed
    const errorMsg = error?.message || error?.toString() || "";
    if (errorMsg.includes("full") || errorMsg.includes("SQLITE_FULL")) {
      console.warn(`Storage full, skipping cache for Pokémon ${pokemonId}`);
    } else {
      console.error("Error caching Pokémon details:", error);
    }
  }
};

// Get cached Pokémon details
export const getCachedPokemonDetails = async (pokemonId) => {
  try {
    const key = `${POKEMON_CACHE_KEY}_${pokemonId}`;
    const cached = await AsyncStorage.getItem(key);
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    console.error("Error getting cached Pokémon details:", error);
    return null;
  }
};

// Add favorite
export const addFavorite = async (pokemonId) => {
  try {
    const favorites = await getFavorites();
    if (!favorites.includes(pokemonId)) {
      favorites.push(pokemonId);
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    }
    return favorites;
  } catch (error) {
    console.error("Error adding favorite:", error);
    return [];
  }
};

// Remove favorite
export const removeFavorite = async (pokemonId) => {
  try {
    const favorites = await getFavorites();
    const updated = favorites.filter((id) => id !== pokemonId);
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error("Error removing favorite:", error);
    return [];
  }
};

// Get all favorites
export const getFavorites = async () => {
  try {
    const favorites = await AsyncStorage.getItem(FAVORITES_KEY);
    return favorites ? JSON.parse(favorites) : [];
  } catch (error) {
    console.error("Error getting favorites:", error);
    return [];
  }
};

// Check if Pokémon is favorite
export const isFavorite = async (pokemonId) => {
  try {
    const favorites = await getFavorites();
    return favorites.includes(pokemonId);
  } catch (error) {
    console.error("Error checking favorite:", error);
    return false;
  }
};

// Clear all cached Pokémon data (useful if storage is full)
export const clearPokemonCache = async () => {
  try {
    const allKeys = await AsyncStorage.getAllKeys();
    const cacheKeys = allKeys.filter((key) =>
      key.startsWith(POKEMON_CACHE_KEY)
    );
    await AsyncStorage.multiRemove(cacheKeys);
    console.log("Cleared Pokémon cache");
  } catch (error) {
    console.error("Error clearing cache:", error);
  }
};
