import { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../hooks/useApp.js";
import { LECCIONES } from "../data/datos.js";
import { Icono } from "../components/Iconos.jsx";

const NIVELES = ["Todas", "Básico", "Intermedio", "Avanzado"];

/** RF08 - Lista de lecciones con filtro por nivel y progreso de lectura. */
export default function Aprender() {
  const { usuario } = useApp();
  const [nivel, setNivel] = useState("Todas");
  const lista = LECCIONES.filter((l) => nivel === "Todas" || l.nivel === nivel);

  return (
    <>
      <h1>Aprender</h1>
      <p className="texto-suave">
        Lecciones cortas para entender las criptomonedas antes de invertir. Has leído {usuario.leidas.length}{" "}
        de {LECCIONES.length}.
      </p>
      <div className="periodos" role="group" aria-label="Filtrar por nivel">
        {NIVELES.map((n) => (
          <button
            key={n}
            type="button"
            className={`periodo ${n === nivel ? "periodo--activo" : ""}`}
            aria-pressed={n === nivel}
            onClick={() => setNivel(n)}
          >
            {n}
          </button>
        ))}
      </div>
      <ul className="lecciones">
        {lista.map((l) => (
          <li key={l.id} className="tarjeta leccion">
            <span className={`etiqueta etiqueta--${l.nivel.toLowerCase().replace("á", "a")}`}>{l.nivel}</span>
            <h2 className="leccion__titulo">{l.titulo}</h2>
            <p className="texto-suave">{l.resumen}</p>
            <div className="leccion__pie">
              <Link to={`/aprender/${l.id}`} className="boton boton--primario boton--chico">
                Leer lección
              </Link>
              <span className="nota">{l.minutos} min</span>
              {usuario.leidas.includes(l.id) && (
                <span className="sube leccion__leida">
                  <Icono nombre="check" tam={16} /> Leída
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
