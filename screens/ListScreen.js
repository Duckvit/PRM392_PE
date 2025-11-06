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
  RefreshControl,
} from "react-native";
import {
  fetchPokemonList,
  fetchPokemonByUrl,
  extractPokemonId,
} from "../services/api";
import {
  cachePokemonList,
  getCachedPokemonList,
  getCachedPokemonDetails,
  cachePokemonDetails,
} from "../services/database";

const ListScreen = ({ navigation }) => {
  const [pokemonList, setPokemonList] = useState([]);
  const [filteredList, setFilteredList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState(null);
  const [types, setTypes] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  // Load Pokémon data
  const loadPokemonData = useCallback(async (useCache = false) => {
    try {
      setLoading(true);
      setError(null);

      let pokemonData = [];

      if (useCache) {
        const cached = await getCachedPokemonList();
        if (cached) {
          pokemonData = cached;
        }
      }

      if (!useCache || pokemonData.length === 0) {
        const list = await fetchPokemonList(1000, 0);
        await cachePokemonList(list);
        pokemonData = list;
      }

      // Fetch details for each Pokémon (limit to 100 to prevent storage overflow)
      const detailedPokemon = await Promise.all(
        pokemonData.slice(0, 100).map(async (pokemon) => {
          const id = extractPokemonId(pokemon.url);
          if (!id) return null;

          let details = await getCachedPokemonDetails(id);
          if (!details) {
            try {
              details = await fetchPokemonByUrl(pokemon.url);
              await cachePokemonDetails(id, details);
            } catch (err) {
              // If caching fails, still use the fetched data
              console.warn(`Failed to cache Pokémon ${id}:`, err.message);
            }
          }

          return {
            id,
            name: pokemon.name,
            url: pokemon.url,
            image: details?.sprites?.front_default || null,
            types: details?.types?.map((t) => t.type.name) || [],
          };
        })
      );

      const validPokemon = detailedPokemon.filter((p) => p !== null);
      setPokemonList(validPokemon);
      setFilteredList(validPokemon);

      // Extract unique types for filter
      const allTypes = new Set();
      validPokemon.forEach((p) => {
        p.types.forEach((t) => allTypes.add(t));
      });
      setTypes(Array.from(allTypes).sort());
    } catch (err) {
      console.error("Error loading Pokémon:", err);
      const cached = await getCachedPokemonList();
      if (cached && cached.length > 0) {
        // Use cached data even if network fails
        const detailedPokemon = await Promise.all(
          cached.slice(0, 100).map(async (pokemon) => {
            const id = extractPokemonId(pokemon.url);
            if (!id) return null;
            const details = await getCachedPokemonDetails(id);
            return {
              id,
              name: pokemon.name,
              url: pokemon.url,
              image: details?.sprites?.front_default || null,
              types: details?.types?.map((t) => t.type.name) || [],
            };
          })
        );
        const validPokemon = detailedPokemon.filter((p) => p !== null);
        setPokemonList(validPokemon);
        setFilteredList(validPokemon);
      } else {
        setError("Could not load data. Please check your connection.");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadPokemonData();
  }, []);

  // Filter Pokémon based on search and type
  useEffect(() => {
    let filtered = pokemonList;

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
  }, [searchQuery, selectedType, pokemonList]);

  const onRefresh = () => {
    setRefreshing(true);
    loadPokemonData(false);
  };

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

  if (loading && !refreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading Pokémon...</Text>
      </View>
    );
  }

  if (error && pokemonList.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => loadPokemonData(false)}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Pokémon List</Text>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search Pokémon..."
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
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.centerContainer}>
            <Text style={styles.emptyText}>No Pokémon found</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#007AFF",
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
    backgroundColor: "#007AFF",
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
  errorText: {
    fontSize: 16,
    color: "#ff3b30",
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
});

export default ListScreen;
