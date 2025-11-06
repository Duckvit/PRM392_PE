const API_BASE_URL = "https://pokeapi.co/api/v2";

// Fetch list of Pokémon
export const fetchPokemonList = async (limit = 1000, offset = 0) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/pokemon?limit=${limit}&offset=${offset}`
    );
    const data = await response.json();
    return data.results;
  } catch (error) {
    console.error("Error fetching Pokémon list:", error);
    throw error;
  }
};

// Fetch detailed Pokémon data
export const fetchPokemonDetails = async (pokemonId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/pokemon/${pokemonId}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching Pokémon details:", error);
    throw error;
  }
};

// Fetch Pokémon by URL
export const fetchPokemonByUrl = async (url) => {
  try {
    const response = await fetch(url);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching Pokémon by URL:", error);
    throw error;
  }
};

// Extract Pokémon ID from URL
export const extractPokemonId = (url) => {
  const matches = url.match(/\/(\d+)\/$/);
  return matches ? parseInt(matches[1]) : null;
};

// Fetch all types for categories
export const fetchPokemonTypes = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/type`);
    const data = await response.json();
    return data.results;
  } catch (error) {
    console.error("Error fetching Pokémon types:", error);
    throw error;
  }
};
