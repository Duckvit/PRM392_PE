import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { fetchPokemonDetails } from "../services/api";
import {
  getCachedPokemonDetails,
  cachePokemonDetails,
  isFavorite,
  addFavorite,
  removeFavorite,
} from "../services/database";

const DetailScreen = ({ route, navigation }) => {
  const { pokemonId } = route.params;
  const [pokemon, setPokemon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favorite, setFavorite] = useState(false);

  useEffect(() => {
    loadPokemonDetails();
    checkFavoriteStatus();
  }, [pokemonId]);

  const loadPokemonDetails = async () => {
    try {
      setLoading(true);
      let details = await getCachedPokemonDetails(pokemonId);

      if (!details) {
        details = await fetchPokemonDetails(pokemonId);
        await cachePokemonDetails(pokemonId, details);
      }

      setPokemon(details);
    } catch (error) {
      console.error("Error loading Pokémon details:", error);
      // Try to get from cache as fallback
      const cached = await getCachedPokemonDetails(pokemonId);
      if (cached) {
        setPokemon(cached);
      }
    } finally {
      setLoading(false);
    }
  };

  const checkFavoriteStatus = async () => {
    const isFav = await isFavorite(pokemonId);
    setFavorite(isFav);
  };

  const toggleFavorite = async () => {
    try {
      if (favorite) {
        await removeFavorite(pokemonId);
        setFavorite(false);
      } else {
        await addFavorite(pokemonId);
        setFavorite(true);
      }
    } catch (error) {
      console.error("Error toggling favorite:", error);
    }
  };

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={toggleFavorite}
          style={styles.favoriteButton}
        >
          <Text style={styles.favoriteIcon}>{favorite ? "❤️" : "🤍"}</Text>
        </TouchableOpacity>
      ),
    });
  }, [favorite, navigation]);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!pokemon) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Pokémon not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.imageContainer}>
        {pokemon.sprites?.front_default && (
          <Image
            source={{ uri: pokemon.sprites.front_default }}
            style={styles.pokemonImage}
          />
        )}
      </View>

      <View style={styles.contentContainer}>
        <Text style={styles.pokemonName}>
          {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
        </Text>
        <Text style={styles.pokemonId}>#{pokemon.id}</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Types</Text>
          <View style={styles.typesContainer}>
            {pokemon.types?.map((type, index) => (
              <View key={index} style={styles.typeBadge}>
                <Text style={styles.typeText}>
                  {type.type.name.charAt(0).toUpperCase() +
                    type.type.name.slice(1)}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Stats</Text>
          {pokemon.stats?.map((stat, index) => (
            <View key={index} style={styles.statRow}>
              <Text style={styles.statName}>
                {stat.stat.name.charAt(0).toUpperCase() +
                  stat.stat.name.slice(1).replace("-", " ")}
              </Text>
              <Text style={styles.statValue}>{stat.base_stat}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Abilities</Text>
          {pokemon.abilities?.map((ability, index) => (
            <View key={index} style={styles.abilityRow}>
              <Text style={styles.abilityText}>
                {ability.ability.name.charAt(0).toUpperCase() +
                  ability.ability.name.slice(1).replace("-", " ")}
              </Text>
              {ability.is_hidden && (
                <Text style={styles.hiddenBadge}>(Hidden)</Text>
              )}
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Physical Attributes</Text>
          <View style={styles.attributeRow}>
            <Text style={styles.attributeLabel}>Height:</Text>
            <Text style={styles.attributeValue}>{pokemon.height / 10}m</Text>
          </View>
          <View style={styles.attributeRow}>
            <Text style={styles.attributeLabel}>Weight:</Text>
            <Text style={styles.attributeValue}>{pokemon.weight / 10}kg</Text>
          </View>
          <View style={styles.attributeRow}>
            <Text style={styles.attributeLabel}>Base Experience:</Text>
            <Text style={styles.attributeValue}>{pokemon.base_experience}</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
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
  },
  imageContainer: {
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 32,
  },
  pokemonImage: {
    width: 200,
    height: 200,
  },
  contentContainer: {
    padding: 20,
  },
  pokemonName: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  pokemonId: {
    fontSize: 18,
    color: "#666",
    marginBottom: 24,
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  typesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  typeBadge: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  typeText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  statName: {
    fontSize: 16,
    color: "#333",
  },
  statValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#007AFF",
  },
  abilityRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  abilityText: {
    fontSize: 16,
    color: "#333",
  },
  hiddenBadge: {
    fontSize: 12,
    color: "#666",
    marginLeft: 8,
    fontStyle: "italic",
  },
  attributeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  attributeLabel: {
    fontSize: 16,
    color: "#666",
  },
  attributeValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  favoriteButton: {
    marginRight: 16,
    padding: 8,
  },
  favoriteIcon: {
    fontSize: 24,
  },
});

export default DetailScreen;
