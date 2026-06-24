import { useState, useEffect } from "react";

const API = "https://pokeapi.co/api/v2";

function Encabezado({ alBuscar }) {
  const [termino, setTermino] = useState("");

  const manejarBusqueda = (e) => {
    e.preventDefault();
    if (termino.trim()) alBuscar(termino.trim().toLowerCase());
  };

  return (
    <header style={estilos.encabezado}>
      <h1 style={estilos.titulo}>Pokédex</h1>
      <form onSubmit={manejarBusqueda} style={estilos.formulario}>
        <input
          style={estilos.input}
          type="text"
          placeholder="Buscar pokémon..."
          value={termino}
          onChange={(e) => setTermino(e.target.value)}
        />
        <button style={estilos.botonBuscar} type="submit">
          Buscar
        </button>
      </form>
    </header>
  );
}

function TarjetaPokemon({ pokemon, alSeleccionar }) {
  const color = coloresTipo[pokemon.types[0].type.name] || "#aaa";
  return (
    <div
      onClick={() => alSeleccionar(pokemon)}
      style={{ ...estilos.tarjeta, background: color }}
    >
      <img
        src={pokemon.sprites.other["official-artwork"].front_default}
        alt={pokemon.name}
        style={estilos.imagen}
      />
      <p style={estilos.numero}>#{String(pokemon.id).padStart(3, "0")}</p>
      <h3 style={estilos.nombreTarjeta}>{pokemon.name}</h3>
      <div style={estilos.tipos}>
        {pokemon.types.map((t) => (
          <span key={t.type.name} style={estilos.etiquetaTipo}>
            {t.type.name}
          </span>
        ))}
      </div>
    </div>
  );
}

function ListaPokemon({ alSeleccionar }) {
  const [pokemones, setPokemones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [pagina, setPagina] = useState(0);
  const porPagina = 12;

  useEffect(() => {
    setCargando(true);
    const offset = pagina * porPagina;
    fetch(`${API}/pokemon?limit=${porPagina}&offset=${offset}`)
      .then((r) => r.json())
      .then((data) => {
        const promesas = data.results.map((p) =>
          fetch(p.url).then((r) => r.json())
        );
        return Promise.all(promesas);
      })
      .then((detalle) => {
        setPokemones(detalle);
        setCargando(false);
      });
  }, [pagina]);

  if (cargando) return <p style={estilos.mensaje}>Cargando pokémones...</p>;

  return (
    <section>
      <div style={estilos.grilla}>
        {pokemones.map((p) => (
          <TarjetaPokemon key={p.id} pokemon={p} alSeleccionar={alSeleccionar} />
        ))}
      </div>
      <div style={estilos.paginacion}>
        <button
          style={estilos.botonPag}
          onClick={() => setPagina((prev) => Math.max(prev - 1, 0))}
          disabled={pagina === 0}
        >
          ← Anterior
        </button>
        <span style={{ color: "#fff", fontWeight: "bold" }}>
          Página {pagina + 1}
        </span>
        <button
          style={estilos.botonPag}
          onClick={() => setPagina((prev) => prev + 1)}
        >
          Siguiente →
        </button>
      </div>
    </section>
  );
}

function DetallePokemon({ nombre, alCerrar }) {
  const [pokemon, setPokemon] = useState(null);
  const [especie, setEspecie] = useState(null);

  useEffect(() => {
    setPokemon(null);
    fetch(`${API}/pokemon/${nombre}`)
      .then((r) => r.json())
      .then((data) => {
        setPokemon(data);
        return fetch(data.species.url);
      })
      .then((r) => r.json())
      .then((esp) => setEspecie(esp));
  }, [nombre]);

  if (!pokemon) return <p style={estilos.mensaje}>Cargando detalle...</p>;

  const descripcion = especie?.flavor_text_entries.find(
    (e) => e.language.name === "es"
  )?.flavor_text.replace(/\f/g, " ");

  const color = coloresTipo[pokemon.types[0].type.name] || "#aaa";

  return (
    <div style={estilos.overlay} onClick={alCerrar}>
      <div
        style={{ ...estilos.modal, borderTop: `6px solid ${color}` }}
        onClick={(e) => e.stopPropagation()}
      >
        <button style={estilos.botonCerrar} onClick={alCerrar}>
          ✕
        </button>
        <img
          src={pokemon.sprites.other["official-artwork"].front_default}
          alt={pokemon.name}
          style={estilos.imagenModal}
        />
        <p style={estilos.numeroModal}>#{String(pokemon.id).padStart(3, "0")}</p>
        <h2 style={estilos.nombreModal}>{pokemon.name}</h2>
        <div style={estilos.tipos}>
          {pokemon.types.map((t) => (
            <span
              key={t.type.name}
              style={{
                ...estilos.etiquetaTipo,
                background: coloresTipo[t.type.name] || "#aaa",
              }}
            >
              {t.type.name}
            </span>
          ))}
        </div>
        {descripcion && <p style={estilos.descripcion}>{descripcion}</p>}
        <div style={estilos.stats}>
          {pokemon.stats.map((s) => (
            <div key={s.stat.name} style={estilos.filaStat}>
              <span style={estilos.nombreStat}>{s.stat.name}</span>
              <div style={estilos.barraStat}>
                <div
                  style={{
                    ...estilos.relleno,
                    width: `${Math.min((s.base_stat / 150) * 100, 100)}%`,
                    background: color,
                  }}
                />
              </div>
              <span style={estilos.valorStat}>{s.base_stat}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ResultadoBusqueda({ termino, alSeleccionar, alLimpiar }) {
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setResultado(null);
    setError(false);
    fetch(`${API}/pokemon/${termino}`)
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => setResultado(data))
      .catch(() => setError(true));
  }, [termino]);

  return (
    <section style={{ marginBottom: "2rem" }}>
      <div style={estilos.encabezadoSeccion}>
        <h2 style={estilos.subtitulo}>Resultado de búsqueda: "{termino}"</h2>
        <button style={estilos.botonLimpiar} onClick={alLimpiar}>
          Ver todos
        </button>
      </div>
      {error && (
        <p style={estilos.error}>No se encontró ningún pokémon con ese nombre.</p>
      )}
      {resultado && (
        <div style={estilos.grilla}>
          <TarjetaPokemon pokemon={resultado} alSeleccionar={alSeleccionar} />
        </div>
      )}
    </section>
  );
}

export default function App() {
  const [seleccionado, setSeleccionado] = useState(null);
  const [busqueda, setBusqueda] = useState("");

  return (
    <div style={estilos.contenedor}>
      <Encabezado alBuscar={setBusqueda} />
      <main style={estilos.main}>
        {busqueda ? (
          <ResultadoBusqueda
            termino={busqueda}
            alSeleccionar={setSeleccionado}
            alLimpiar={() => setBusqueda("")}
          />
        ) : (
          <ListaPokemon alSeleccionar={setSeleccionado} />
        )}
      </main>
      {seleccionado && (
        <DetallePokemon
          nombre={seleccionado.name}
          alCerrar={() => setSeleccionado(null)}
        />
      )}
    </div>
  );
}

const coloresTipo = {
  fire: "#F08030",
  water: "#6890F0",
  grass: "#78C850",
  electric: "#F8D030",
  psychic: "#F85888",
  ice: "#98D8D8",
  dragon: "#7038F8",
  dark: "#705848",
  fairy: "#EE99AC",
  normal: "#A8A878",
  fighting: "#C03028",
  flying: "#A890F0",
  poison: "#A040A0",
  ground: "#E0C068",
  rock: "#B8A038",
  bug: "#A8B820",
  ghost: "#705898",
  steel: "#B8B8D0",
};

const estilos = {
  contenedor: {
    minHeight: "100vh",
    background: "#1a1a2e",
    fontFamily: "'Segoe UI', sans-serif",
    color: "#fff",
  },
  encabezado: {
    background: "#16213e",
    padding: "1.2rem 2rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "1rem",
    boxShadow: "0 2px 12px rgba(0,0,0,0.4)",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  titulo: {
    margin: 0,
    fontSize: "1.8rem",
    fontWeight: 900,
    letterSpacing: "2px",
    color: "#e94560",
  },
  formulario: {
    display: "flex",
    gap: "0.5rem",
  },
  input: {
    padding: "0.5rem 1rem",
    borderRadius: "8px",
    border: "none",
    background: "#0f3460",
    color: "#fff",
    fontSize: "1rem",
    outline: "none",
    width: "200px",
  },
  botonBuscar: {
    padding: "0.5rem 1.2rem",
    borderRadius: "8px",
    border: "none",
    background: "#e94560",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer",
    fontSize: "1rem",
  },
  main: {
    maxWidth: "1100px",
    margin: "0 auto",
    padding: "2rem 1rem",
  },
  grilla: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
    gap: "1.2rem",
  },
  tarjeta: {
    borderRadius: "16px",
    padding: "1rem",
    cursor: "pointer",
    textAlign: "center",
    transition: "transform 0.2s, box-shadow 0.2s",
    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
  },
  imagen: {
    width: "100px",
    height: "100px",
    objectFit: "contain",
    filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.4))",
  },
  numero: {
    margin: "0.2rem 0 0",
    fontSize: "0.8rem",
    color: "rgba(255,255,255,0.7)",
  },
  nombreTarjeta: {
    margin: "0.2rem 0",
    textTransform: "capitalize",
    fontWeight: 700,
    color: "#fff",
    textShadow: "0 1px 4px rgba(0,0,0,0.5)",
  },
  tipos: {
    display: "flex",
    gap: "0.4rem",
    justifyContent: "center",
    flexWrap: "wrap",
    marginTop: "0.4rem",
  },
  etiquetaTipo: {
    background: "rgba(255,255,255,0.25)",
    borderRadius: "20px",
    padding: "0.15rem 0.6rem",
    fontSize: "0.75rem",
    fontWeight: "bold",
    textTransform: "capitalize",
    color: "#fff",
  },
  paginacion: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "1.5rem",
    marginTop: "2rem",
  },
  botonPag: {
    padding: "0.5rem 1.2rem",
    borderRadius: "8px",
    border: "none",
    background: "#e94560",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer",
    fontSize: "0.95rem",
  },
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.7)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
    padding: "1rem",
  },
  modal: {
    background: "#16213e",
    borderRadius: "20px",
    padding: "2rem",
    maxWidth: "420px",
    width: "100%",
    position: "relative",
    maxHeight: "90vh",
    overflowY: "auto",
  },
  botonCerrar: {
    position: "absolute",
    top: "1rem",
    right: "1rem",
    background: "transparent",
    border: "none",
    color: "#fff",
    fontSize: "1.3rem",
    cursor: "pointer",
  },
  imagenModal: {
    width: "160px",
    height: "160px",
    objectFit: "contain",
    display: "block",
    margin: "0 auto",
    filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.5))",
  },
  numeroModal: {
    textAlign: "center",
    color: "rgba(255,255,255,0.5)",
    margin: "0.5rem 0 0",
    fontSize: "0.9rem",
  },
  nombreModal: {
    textAlign: "center",
    textTransform: "capitalize",
    fontSize: "1.8rem",
    fontWeight: 900,
    margin: "0.2rem 0 0.6rem",
  },
  descripcion: {
    fontSize: "0.9rem",
    color: "rgba(255,255,255,0.75)",
    lineHeight: 1.6,
    margin: "0.8rem 0",
    textAlign: "center",
  },
  stats: {
    marginTop: "1rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.6rem",
  },
  filaStat: {
    display: "flex",
    alignItems: "center",
    gap: "0.6rem",
  },
  nombreStat: {
    width: "90px",
    fontSize: "0.75rem",
    textTransform: "capitalize",
    color: "rgba(255,255,255,0.65)",
    flexShrink: 0,
  },
  barraStat: {
    flex: 1,
    height: "8px",
    background: "rgba(255,255,255,0.1)",
    borderRadius: "4px",
    overflow: "hidden",
  },
  relleno: {
    height: "100%",
    borderRadius: "4px",
    transition: "width 0.4s ease",
  },
  valorStat: {
    width: "30px",
    textAlign: "right",
    fontSize: "0.8rem",
    fontWeight: "bold",
  },
  mensaje: {
    textAlign: "center",
    color: "rgba(255,255,255,0.6)",
    marginTop: "3rem",
    fontSize: "1.1rem",
  },
  encabezadoSeccion: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "1rem",
  },
  subtitulo: {
    margin: 0,
    fontSize: "1.1rem",
    color: "rgba(255,255,255,0.8)",
  },
  botonLimpiar: {
    padding: "0.4rem 1rem",
    borderRadius: "8px",
    border: "none",
    background: "#0f3460",
    color: "#fff",
    cursor: "pointer",
    fontSize: "0.9rem",
  },
  error: {
    color: "#e94560",
    textAlign: "center",
    marginTop: "1rem",
  },
};