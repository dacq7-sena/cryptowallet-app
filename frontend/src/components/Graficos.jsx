// Gráficos en SVG hechos a mano: línea de precio y torta de distribución.
import { formatoDinero } from "../utils/formato.js";

/** Gráfico de línea del precio; el texto alternativo resume mínimo, máximo y último valor. */
export function GraficoLinea({ datos, etiquetas, titulo, alto = 200 }) {
  const ancho = 520,
    m = 28;
  const min = Math.min(...datos),
    max = Math.max(...datos);
  const rango = max - min || 1;
  const x = (i) => m + (i * (ancho - 2 * m)) / (datos.length - 1);
  const y = (v) => alto - m - ((v - min) * (alto - 2 * m)) / rango;
  const puntos = datos.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const area = `${m},${alto - m} ${puntos} ${ancho - m},${alto - m}`;
  return (
    <figure className="grafico">
      <svg
        viewBox={`0 0 ${ancho} ${alto}`}
        role="img"
        aria-label={`${titulo}. Mínimo ${formatoDinero(min)}, máximo ${formatoDinero(max)}, último ${formatoDinero(datos.at(-1))}.`}
      >
        {[0, 0.5, 1].map((f) => (
          <line
            key={f}
            x1={m}
            x2={ancho - m}
            y1={m + f * (alto - 2 * m)}
            y2={m + f * (alto - 2 * m)}
            className="grafico__guia"
          />
        ))}
        <polygon points={area} className="grafico__area" />
        <polyline points={puntos} className="grafico__linea" />
        {datos.map((v, i) => (
          <circle key={i} cx={x(i)} cy={y(v)} r="3.5" className="grafico__punto" />
        ))}
        {etiquetas.map((t, i) => (
          <text key={t + i} x={x(i)} y={alto - 8} textAnchor="middle" className="grafico__texto">
            {t}
          </text>
        ))}
      </svg>
    </figure>
  );
}

const COLORES = ["#1D4ED8", "#93C5FD", "#0F766E", "#F59E0B", "#7C3AED"];

/** Gráfico de torta con la distribución del portafolio, hecho con trazos de círculo SVG. */
export function GraficoTorta({ partes }) {
  const total = partes.reduce((s, p) => s + p.valor, 0);
  let acumulado = 0;
  const r = 70,
    c = 2 * Math.PI * r;
  return (
    <div className="torta">
      <svg
        viewBox="0 0 180 180"
        role="img"
        aria-label={`Distribución del portafolio: ${partes.map((p) => `${p.nombre} ${Math.round((p.valor / total) * 100)} por ciento`).join(", ")}.`}
      >
        <circle cx="90" cy="90" r={r} fill="none" stroke="#E5E7EB" strokeWidth="34" />
        {partes.map((p, i) => {
          const frac = p.valor / total;
          const el = (
            <circle
              key={p.nombre}
              cx="90"
              cy="90"
              r={r}
              fill="none"
              stroke={COLORES[i % COLORES.length]}
              strokeWidth="34"
              strokeDasharray={`${frac * c} ${c}`}
              strokeDashoffset={-acumulado * c}
              transform="rotate(-90 90 90)"
            />
          );
          acumulado += frac;
          return el;
        })}
      </svg>
      <ul className="torta__leyenda">
        {partes.map((p, i) => (
          <li key={p.nombre}>
            <span
              className="torta__color"
              style={{ background: COLORES[i % COLORES.length] }}
              aria-hidden="true"
            />
            {p.nombre} <strong>{Math.round((p.valor / total) * 100)} %</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
