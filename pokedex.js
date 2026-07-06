const prompt = require("prompt-sync")();

const BASE_URL = "https://pokeapi.co/api/v2/pokemon";

async function buscarPokemon(nombre, silencioso = false) {
  const url = `${BASE_URL}/${nombre.toLowerCase()}`;

  try {
    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      if (!silencioso) {
        console.warn(`No se encontro el Pokemon "${nombre}" (status ${respuesta.status})`);
      }
      return null;
    }

    const datos = await respuesta.json();
    return datos;
  } catch (error) {
    if (!silencioso) {
      console.warn(`Error al buscar "${nombre}":`, error.message);
    }
    return null;
  }
}

let cacheNombres = null;

async function obtenerTodosLosNombres() {
  if (cacheNombres) {
    return cacheNombres;
  }

  const nombres = [];
  let url = `${BASE_URL}?limit=100`;

  while (url) {
    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      console.warn(`Error al obtener la lista (status ${respuesta.status})`);
      break;
    }

    const datos = await respuesta.json();

    for (const item of datos.results) {
      nombres.push(item.name);
    }

    url = datos.next;
  }

  cacheNombres = nombres.sort();
  return cacheNombres;
}

function filtrarPorLetra(nombres, letra) {
  const l = letra.toLowerCase().trim();
  return nombres.filter((nombre) => nombre.startsWith(l));
}

function filtrarPorCoincidencia(nombres, texto) {
  const t = texto.toLowerCase().trim();
  return nombres.filter((nombre) => nombre.includes(t));
}

function quiereSalir(texto) {
  const t = texto.toLowerCase();
  return t === "0" || t === "salir" || t === "menu" || t === "q";
}

async function mostrarFichasFiltradas(nombresFiltrados) {
  if (nombresFiltrados.length === 0) {
    console.warn("No se encontraron Pokemon.");
    return;
  }

  console.log(`\nEncontrados: ${nombresFiltrados.length}\n`);

  for (let i = 0; i < nombresFiltrados.length; i++) {
    console.log(`${String(i + 1).padStart(4)}. ${nombresFiltrados[i]}`);
  }

  console.log("\nEscribe un numero o nombre para ver la ficha.");
  console.log("Escribe 0 para volver al menu principal.\n");

  while (true) {
    const entrada = prompt("Tu eleccion (0 = volver): ");

    if (!entrada || !entrada.trim() || quiereSalir(entrada.trim())) {
      return;
    }

    const texto = entrada.trim();

    if (texto.toLowerCase() === "todos") {
      const confirmar = prompt(
        `Son ${nombresFiltrados.length} Pokemon y tardara varios minutos. Continuar? (s/n): `
      );
      if (confirmar.toLowerCase() !== "s") {
        continue;
      }

      for (let i = 0; i < nombresFiltrados.length; i++) {
        console.log(`[${i + 1}/${nombresFiltrados.length}] ${nombresFiltrados[i]}`);
        const datos = await buscarPokemon(nombresFiltrados[i], true);
        if (datos) {
          mostrarFicha(datos);
        }
      }
      return;
    }

    let nombreElegido = null;
    const numero = parseInt(texto, 10);

    if (!Number.isNaN(numero) && numero >= 1 && numero <= nombresFiltrados.length) {
      nombreElegido = nombresFiltrados[numero - 1];
    } else {
      const coincidencias = nombresFiltrados.filter((nombre) => nombre.includes(texto.toLowerCase()));

      if (coincidencias.length === 0) {
        console.warn("No hay coincidencias en esta lista.");
        continue;
      }

      if (coincidencias.length === 1) {
        nombreElegido = coincidencias[0];
      } else {
        console.log(`\nVarias coincidencias (${coincidencias.length}):`);
        for (let i = 0; i < coincidencias.length; i++) {
          console.log(`${i + 1}. ${coincidencias[i]}`);
        }

        const sub = prompt("Elige numero (0 = volver): ");

        if (!sub || !sub.trim() || quiereSalir(sub.trim())) {
          return;
        }

        const subNum = parseInt(sub, 10);

        if (!Number.isNaN(subNum) && subNum >= 1 && subNum <= coincidencias.length) {
          nombreElegido = coincidencias[subNum - 1];
        } else {
          console.warn("Seleccion no valida.");
          continue;
        }
      }
    }

    const datos = await buscarPokemon(nombreElegido, true);
    mostrarFicha(datos);

    const otro = prompt("Ver otro Pokemon de esta lista? (s/n): ");
    if (otro.toLowerCase() !== "s") {
      return;
    }
  }
}

async function listarPorAbecedario() {
  console.log("\nListado por abecedario");
  console.log("1. Filtrar por letra");
  console.log("2. Buscar por coincidencia");
  console.log("3. Listar todos");

  const opcion = prompt("Elige una opcion: ");
  console.log("Cargando lista de Pokemon...");
  const nombres = await obtenerTodosLosNombres();

  let filtrados = [];

  if (opcion === "1") {
    const letra = prompt("Escribe una letra (a-z): ");
    if (!letra || letra.trim().length !== 1) {
      console.warn("Debes escribir una sola letra.");
      return;
    }
    filtrados = filtrarPorLetra(nombres, letra);
  } else if (opcion === "2") {
    const texto = prompt("Escribe parte del nombre: ");
    if (!texto || !texto.trim()) {
      console.warn("Debes escribir un texto para buscar.");
      return;
    }
    filtrados = filtrarPorCoincidencia(nombres, texto);
  } else if (opcion === "3") {
    filtrados = nombres;
  } else {
    console.warn("Opcion no valida.");
    return;
  }

  await mostrarFichasFiltradas(filtrados);
}

async function listarTodosLosPokemon() {
  console.log("Obteniendo lista de Pokemon...");
  const nombres = await obtenerTodosLosNombres();
  await mostrarFichasFiltradas(nombres);
}

function mostrarFicha(datos) {
  if (!datos) {
    console.warn("No hay datos para mostrar.");
    return;
  }

  console.log(`\n${datos.name.toUpperCase()} #${datos.id}`);

  const tipos = datos.types.map((t) => t.type.name).join(" / ");
  console.log(`Tipo: ${tipos}`);

  const alturaCm = datos.height * 10;
  const pesoKg = datos.weight / 10;
  console.log(`Altura: ${alturaCm} cm`);
  console.log(`Peso: ${pesoKg} kg`);

  console.log("Stats:");
  for (const stat of datos.stats) {
    console.log(`  ${stat.stat.name}: ${stat.base_stat}`);
  }

  console.log("Habilidades:");
  for (const habilidad of datos.abilities) {
    const oculta = habilidad.is_hidden ? " (oculta)" : "";
    console.log(`  - ${habilidad.ability.name}${oculta}`);
  }
  console.log("");
}

function obtenerStat(datos, nombreStat) {
  for (const stat of datos.stats) {
    if (stat.stat.name === nombreStat) {
      return stat.base_stat;
    }
  }
  return null;
}

const STATS_VALIDAS = [
  "hp",
  "attack",
  "defense",
  "special-attack",
  "special-defense",
  "speed",
];

async function compararPokemon(nombre1, nombre2, stat) {
  const pokemon1 = await buscarPokemon(nombre1);
  const pokemon2 = await buscarPokemon(nombre2);

  if (!pokemon1 || !pokemon2) {
    console.warn("No se puede comparar: uno o ambos Pokemon no existen.");
    return;
  }

  const valor1 = obtenerStat(pokemon1, stat);
  const valor2 = obtenerStat(pokemon2, stat);

  if (valor1 === null || valor2 === null) {
    console.warn(`Stat "${stat}" no valida. Stats disponibles: ${STATS_VALIDAS.join(", ")}`);
    return;
  }

  console.log(`\nComparacion de ${stat}:`);
  console.log(`  ${pokemon1.name}: ${valor1}`);
  console.log(`  ${pokemon2.name}: ${valor2}`);

  if (valor1 > valor2) {
    console.log(`Gana ${pokemon1.name.toUpperCase()}`);
  } else if (valor2 > valor1) {
    console.log(`Gana ${pokemon2.name.toUpperCase()}`);
  } else {
    console.log("Empate");
  }
}

async function pokemonMasFuerte(listaNombres, stat) {
  let mejorNombre = null;
  let mejorValor = -1;

  for (const nombre of listaNombres) {
    const datos = await buscarPokemon(nombre);

    if (!datos) {
      continue;
    }

    const valor = obtenerStat(datos, stat);

    if (valor === null) {
      continue;
    }

    if (valor > mejorValor) {
      mejorNombre = datos.name;
      mejorValor = valor;
    }
  }

  if (mejorNombre) {
    console.log(`\nEl Pokemon mas fuerte en ${stat}: ${mejorNombre.toUpperCase()} (${mejorValor})`);
  } else {
    console.warn(`No se encontro ningun Pokemon valido para la stat "${stat}".`);
  }

  return mejorNombre;
}

async function desafioFinal() {
  console.log("\nDESAFIO FINAL - Mi equipo Pokemon");

  const miEquipo = [
    "charizard",
    "blastoise",
    "venusaur",
    "pikachu",
    "snorlax",
    "dragonite",
  ];

  console.log("Equipo:", miEquipo.join(", "));

  const ganadorAtaque = await pokemonMasFuerte(miEquipo, "attack");
  await pokemonMasFuerte(miEquipo, "defense");

  if (ganadorAtaque) {
    const datosGanador = await buscarPokemon(ganadorAtaque);
    console.log("\nFicha del campeon en ataque:");
    mostrarFicha(datosGanador);
  }
}

async function ejecutarEjercicios() {
  console.log("\nEjercicios del taller\n");

  console.log("--- Ejercicio 3: Fichas de Pokemon ---");
  const bulbasaur = await buscarPokemon("bulbasaur");
  mostrarFicha(bulbasaur);

  const mewtwo = await buscarPokemon("mewtwo");
  mostrarFicha(mewtwo);

  console.log("--- Ejercicio 4: Comparaciones ---");
  await compararPokemon("snorlax", "machamp", "attack");
  await compararPokemon("onix", "golem", "defense");
  await compararPokemon("pikachu", "raichu", "fuerza");
}

async function menu() {
  let salir = false;

  while (!salir) {
    console.log("\nPOKEDEX DE CONSOLA");
    console.log("1. Buscar Pokemon");
    console.log("2. Comparar dos Pokemon");
    console.log("3. Pokemon mas fuerte (lista)");
    console.log("4. Ejecutar ejercicios");
    console.log("5. Desafio final");
    console.log("6. Listar por abecedario");
    console.log("0. Salir");

    const opcion = prompt("Elige una opcion: ");

    switch (opcion) {
      case "1": {
        const nombre = prompt("Nombre del Pokemon: ");
        const datos = await buscarPokemon(nombre);
        mostrarFicha(datos);
        break;
      }
      case "2": {
        const n1 = prompt("Primer Pokemon: ");
        const n2 = prompt("Segundo Pokemon: ");
        const stat = prompt(`Stat (${STATS_VALIDAS.join(", ")}): `);
        await compararPokemon(n1, n2, stat);
        break;
      }
      case "3": {
        const lista = prompt("Nombres separados por coma: ");
        const stat = prompt(`Stat (${STATS_VALIDAS.join(", ")}): `);
        const nombres = lista.split(",").map((n) => n.trim());
        await pokemonMasFuerte(nombres, stat);
        break;
      }
      case "4":
        await ejecutarEjercicios();
        break;
      case "5":
        await desafioFinal();
        break;
      case "6":
        await listarPorAbecedario();
        break;
      case "0":
        salir = true;
        console.log("Hasta luego.");
        break;
      default:
        console.log("Opcion no valida.");
    }
  }
}

if (require.main === module) {
  menu();
}

module.exports = {
  buscarPokemon,
  mostrarFicha,
  obtenerStat,
  compararPokemon,
  pokemonMasFuerte,
  listarPorAbecedario,
  listarTodosLosPokemon,
  desafioFinal,
  ejecutarEjercicios,
};
