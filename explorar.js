async function explorar() {
  const url = "https://pokeapi.co/api/v2/pokemon/pikachu";

  const respuesta = await fetch(url);
  console.log("Status:", respuesta.status);

  const datos = await respuesta.json();
  console.log(datos);
}

explorar();
