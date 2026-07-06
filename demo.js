const {
  buscarPokemon,
  mostrarFicha,
  compararPokemon,
  pokemonMasFuerte,
  desafioFinal,
  ejecutarEjercicios,
} = require("./pokedex");

async function main() {
  console.log("=== Prueba rapida: buscarPokemon ===");
  const pikachu = await buscarPokemon("pikachu");
  mostrarFicha(pikachu);

  console.log("=== Prueba: Pokemon inexistente ===");
  await buscarPokemon("noexiste123");

  await ejecutarEjercicios();
  await desafioFinal();

  console.log("\nTodas las pruebas completadas.");
}

main();
