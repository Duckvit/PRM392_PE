import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { getCachedPokemonDetails } from "../services/database";
import { getFavorites } from "../services/database";

const FavoritesScreen = ({ navigation }) => {
  const [favoritePokemon, setFavoritePokemon] = useState([]);
  const [filteredList, setFilteredList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState(null);
  const [types, setTypes] = useState([]);

  const loadFavorites = useCallback(async () => {
    try {
      setLoading(true);
      const favoriteIds = await getFavorites();

      if (favoriteIds.length === 0) {
        setFavoritePokemon([]);
        setFilteredList([]);
        setTypes([]);
        return;
      }

      // Load details for each favorite Pokémon
      const pokemonDetails = await Promise.all(
        favoriteIds.map(async (id) => {
          const details = await getCachedPokemonDetails(id);
          if (details) {
            return {
              id: details.id,
              name: details.name,
              image: details.sprites?.front_default || null,
              types: details.types?.map((t) => t.type.name) || [],
            };
          }
          return null;
        })
      );

      const validPokemon = pokemonDetails.filter((p) => p !== null);
      setFavoritePokemon(validPokemon);
      setFilteredList(validPokemon);

      // Extract unique types for filter
      const allTypes = new Set();
      validPokemon.forEach((p) => {
        p.types.forEach((t) => allTypes.add(t));
      });
      setTypes(Array.from(allTypes).sort());
    } catch (error) {
      console.error("Error loading favorites:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Reload favorites when screen is focused
  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [loadFavorites])
  );

  // Filter Pokémon based on search and type
  useEffect(() => {
    let filtered = favoritePokemon;

    if (searchQuery) {
      filtered = filtered.filter((pokemon) =>
        pokemon.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedType) {
      filtered = filtered.filter((pokemon) =>
        pokemon.types.includes(selectedType)
      );
    }

    setFilteredList(filtered);
  }, [searchQuery, selectedType, favoritePokemon]);

  const renderPokemonItem = ({ item }) => (
    <TouchableOpacity
      style={styles.pokemonItem}
      onPress={() => navigation.navigate("Detail", { pokemonId: item.id })}
    >
      {item.image && (
        <Image source={{ uri: item.image }} style={styles.pokemonImage} />
      )}
      <View style={styles.pokemonInfo}>
        <Text style={styles.pokemonName}>
          {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
        </Text>
        <Text style={styles.pokemonId}>#{item.id}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading favorites...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Favorites</Text>
      </View>

      {favoritePokemon.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>You have no favorites yet</Text>
          <Text style={styles.emptySubtext}>
            Add favorites from the Detail screen
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search favorites..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {types.length > 0 && (
            <View style={styles.filterContainer}>
              <Text style={styles.filterLabel}>Filter by Type:</Text>
              <View style={styles.typeButtons}>
                <TouchableOpacity
                  style={[
                    styles.typeButton,
                    !selectedType && styles.typeButtonActive,
                  ]}
                  onPress={() => setSelectedType(null)}
                >
                  <Text
                    style={[
                      styles.typeButtonText,
                      !selectedType && styles.typeButtonTextActive,
                    ]}
                  >
                    All
                  </Text>
                </TouchableOpacity>
                {types.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeButton,
                      selectedType === type && styles.typeButtonActive,
                    ]}
                    onPress={() =>
                      setSelectedType(selectedType === type ? null : type)
                    }
                  >
                    <Text
                      style={[
                        styles.typeButtonText,
                        selectedType === type && styles.typeButtonTextActive,
                      ]}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <FlatList
            data={filteredList}
            renderItem={renderPokemonItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={
              <View style={styles.centerContainer}>
                <Text style={styles.emptyText}>No favorites found</Text>
              </View>
            }
          />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#FF3B30",
    padding: 16,
    paddingTop: 50,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
  },
  searchContainer: {
    padding: 16,
    backgroundColor: "#fff",
  },
  searchInput: {
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  filterContainer: {
    padding: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },
  typeButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  typeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    marginRight: 8,
    marginBottom: 8,
  },
  typeButtonActive: {
    backgroundColor: "#FF3B30",
  },
  typeButtonText: {
    fontSize: 14,
    color: "#333",
  },
  typeButtonTextActive: {
    color: "#fff",
  },
  listContainer: {
    padding: 16,
  },
  pokemonItem: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  pokemonImage: {
    width: 80,
    height: 80,
    marginRight: 16,
  },
  pokemonInfo: {
    flex: 1,
  },
  pokemonName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  pokemonId: {
    fontSize: 14,
    color: "#666",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#666",
  },
  emptyText: {
    fontSize: 18,
    color: "#666",
    textAlign: "center",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
  },
});

export default FavoritesScreen;
