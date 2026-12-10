// Íconos SVG propios (sin librerías externas), heredan el color del texto.
const TRAZOS = {
  mercado: <path d="M3 17l5-5 4 4 8-9M15 7h5v5" />,
  simular: <path d="M4 8h13l-3-3M20 16H7l3 3" />,
  portafolio: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4v8l6 5" />
    </>
  ),
  historial: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l3 2" />
    </>
  ),
  aprender: <path d="M4 6l8-3 8 3-8 3-8-3zm3 2v5c0 1.5 2.5 3 5 3s5-1.5 5-3V8" />,
  buscar: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="M20 20l-4.5-4.5" />
    </>
  ),
  check: <path d="M5 12l4 4 10-10" />,
  alerta: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v6M12 16.5v.5" />
    </>
  ),
};

export function Icono({ nombre, tam = 22 }) {
  return (
    <svg
      width={tam}
      height={tam}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {TRAZOS[nombre]}
    </svg>
  );
}
