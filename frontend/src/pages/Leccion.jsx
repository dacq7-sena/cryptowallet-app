import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useApp } from "../hooks/useApp.js";
import { LECCIONES } from "../data/datos.js";
import { Icono } from "../components/Iconos.jsx";

/** RF08 - Lectura de una lección, con índice y paso a la siguiente. */
export default function Leccion() {
  const { id } = useParams();
  const { usuario, marcarLeida } = useApp();
  const navigate = useNavigate();
  const i = LECCIONES.findIndex((l) => l.id === id);
  if (i < 0) return <Navigate to="/aprender" replace />;
  const l = LECCIONES[i];
  const siguiente = LECCIONES[(i + 1) % LECCIONES.length];
  const leida = usuario.leidas.includes(l.id);

  return (
    <>
      <Link to="/aprender" className="enlace volver">
        ← Volver a Aprender
      </Link>
      <div className="rejilla rejilla--mercado">
        <article className="tarjeta articulo">
          <span className={`etiqueta etiqueta--${l.nivel.toLowerCase().replace("á", "a")}`}>
            {l.nivel} · {l.minutos} min
          </span>
          <h1>{l.titulo}</h1>
          {l.secciones.map(([t, texto], k) => (
            <section key={t} id={`s${k}`}>
              <h2>{t}</h2>
              <p>{texto}</p>
            </section>
          ))}
          <div className="botonera">
            <button
              type="button"
              className="boton boton--secundario"
              onClick={() => marcarLeida(l.id)}
              disabled={leida}
            >
              {leida ? (
                <>
                  <Icono nombre="check" tam={18} /> Leída
                </>
              ) : (
                "Marcar como leída"
              )}
            </button>
            <button
              type="button"
              className="boton boton--primario"
              onClick={() => {
                marcarLeida(l.id);
                navigate(`/aprender/${siguiente.id}`);
              }}
            >
              Siguiente lección →
            </button>
          </div>
        </article>
        <aside className="lateral">
          <nav className="tarjeta" aria-label="En esta lección">
            <h2 className="tarjeta__titulo">En esta lección</h2>
            <ol className="indice">
              {l.secciones.map(([t], k) => (
                <li key={t}>
                  <a
                    href={`#s${k}`}
                    className="enlace"
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(`s${k}`).scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    {t}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <Link to="/simular" className="aviso">
            Ponlo en práctica: <strong>simula tu primera compra</strong>
          </Link>
        </aside>
      </div>
    </>
  );
}
