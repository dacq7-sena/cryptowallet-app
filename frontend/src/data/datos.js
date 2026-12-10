// Datos de referencia del front-end. Los precios se actualizan en vivo desde CoinGecko
// (servicios/api.js); estos valores se usan cuando no hay conexión. El historial de 7 días
// alimenta los gráficos.

export const CRIPTOMONEDAS = [
  {
    simbolo: "BTC",
    idCoingecko: "bitcoin",
    nombre: "Bitcoin",
    precio: 97250,
    variacion24h: 1.8,
    capitalizacion: "1,9 billones",
    volumen: "38.400 millones",
    max24h: 97880,
    min24h: 95310,
    historial: [93100, 94250, 93800, 95400, 96100, 95550, 97250],
    leccion: "que-es-una-criptomoneda",
  },
  {
    simbolo: "ETH",
    idCoingecko: "ethereum",
    nombre: "Ethereum",
    precio: 3610.5,
    variacion24h: 0.9,
    capitalizacion: "435.000 millones",
    volumen: "21.700 millones",
    max24h: 3645,
    min24h: 3561,
    historial: [3480, 3525, 3510, 3590, 3555, 3578, 3610.5],
    leccion: "como-funciona-la-blockchain",
  },
  {
    simbolo: "SOL",
    idCoingecko: "solana",
    nombre: "Solana",
    precio: 212.4,
    variacion24h: -2.3,
    capitalizacion: "101.000 millones",
    volumen: "4.900 millones",
    max24h: 219.8,
    min24h: 209.1,
    historial: [205.2, 210.7, 216.9, 221.3, 218.4, 217.4, 212.4],
    leccion: "volatilidad-y-gestion-del-riesgo",
  },
  {
    simbolo: "ADA",
    idCoingecko: "cardano",
    nombre: "Cardano",
    precio: 0.98,
    variacion24h: 0.4,
    capitalizacion: "34.800 millones",
    volumen: "1.100 millones",
    max24h: 0.995,
    min24h: 0.962,
    historial: [0.93, 0.95, 0.94, 0.96, 0.97, 0.976, 0.98],
    leccion: "como-funciona-la-blockchain",
  },
  {
    simbolo: "USDT",
    idCoingecko: "tether",
    nombre: "Tether",
    precio: 1,
    variacion24h: 0,
    capitalizacion: "140.000 millones",
    volumen: "62.000 millones",
    max24h: 1.001,
    min24h: 0.999,
    historial: [1, 1, 1, 1, 1, 1, 1],
    leccion: "stablecoins-y-defi",
  },
];

export const LECCIONES = [
  {
    id: "que-es-una-criptomoneda",
    titulo: "¿Qué es una criptomoneda?",
    nivel: "Básico",
    minutos: 5,
    resumen: "Qué es, cómo se diferencia del dinero tradicional y para qué se usa.",
    secciones: [
      [
        "Definición",
        "Una criptomoneda es un activo digital que funciona sobre una red descentralizada llamada blockchain. No la emite un banco central y sus transacciones quedan registradas en un libro público que comparten miles de computadores.",
      ],
      [
        "Cómo se crea",
        "Las nuevas unidades se generan según las reglas de cada red, por ejemplo mediante minería o validación de bloques, y su cantidad total suele estar definida desde el inicio.",
      ],
      [
        "Ideas clave",
        "Su precio cambia según la oferta y la demanda. Se guarda en una billetera (wallet) protegida con una llave privada. Su alta volatilidad hace que se pueda ganar o perder dinero rápidamente.",
      ],
    ],
  },
  {
    id: "como-funciona-la-blockchain",
    titulo: "Cómo funciona la blockchain",
    nivel: "Básico",
    minutos: 8,
    resumen: "Bloques, cadenas, nodos y consenso explicados con ejemplos sencillos.",
    secciones: [
      [
        "Bloques y cadena",
        "Cada bloque guarda un grupo de transacciones y la huella del bloque anterior. Así se forma una cadena en la que cambiar un dato antiguo obligaría a cambiar todos los bloques siguientes.",
      ],
      [
        "Nodos",
        "Miles de computadores (nodos) guardan una copia de la cadena y verifican las transacciones nuevas.",
      ],
      [
        "Consenso",
        "Los nodos se ponen de acuerdo sobre cuál es el siguiente bloque válido mediante reglas llamadas mecanismos de consenso.",
      ],
    ],
  },
  {
    id: "wallets-y-seguridad",
    titulo: "Wallets y seguridad",
    nivel: "Intermedio",
    minutos: 7,
    resumen: "Tipos de billeteras, llaves privadas y buenas prácticas para proteger los fondos.",
    secciones: [
      [
        "Tipos de billeteras",
        "Hay billeteras en línea, en el celular, en el computador y físicas. Las físicas guardan la llave privada fuera de internet.",
      ],
      [
        "La llave privada",
        "Quien tiene la llave privada controla los fondos. Nunca se comparte y se guarda una copia de seguridad en un lugar seguro.",
      ],
      [
        "Buenas prácticas",
        "Activa la verificación en dos pasos, desconfía de mensajes que pidan tus claves y verifica siempre la dirección antes de enviar.",
      ],
    ],
  },
  {
    id: "volatilidad-y-gestion-del-riesgo",
    titulo: "Volatilidad y gestión del riesgo",
    nivel: "Intermedio",
    minutos: 6,
    resumen: "Por qué cambian los precios, diversificación y cómo no invertir más de lo que se puede perder.",
    secciones: [
      [
        "Volatilidad",
        "El precio de las criptomonedas puede subir o bajar mucho en pocas horas por noticias, regulación o cambios en la demanda.",
      ],
      [
        "Diversificación",
        "Repartir la inversión entre varios activos reduce el impacto de una caída fuerte en uno solo.",
      ],
      [
        "Regla de oro",
        "Invierte solo el dinero que estás dispuesto a perder y define desde antes cuánto riesgo aceptas.",
      ],
    ],
  },
  {
    id: "stablecoins-y-defi",
    titulo: "Stablecoins y DeFi",
    nivel: "Avanzado",
    minutos: 10,
    resumen: "Qué son las monedas estables y las finanzas descentralizadas, con sus ventajas y riesgos.",
    secciones: [
      [
        "Stablecoins",
        "Son criptomonedas que buscan mantener un valor estable, normalmente atado al dólar, como Tether (USDT).",
      ],
      [
        "Finanzas descentralizadas",
        "DeFi agrupa servicios financieros (préstamos, intercambios) que funcionan con contratos inteligentes, sin un banco intermediario.",
      ],
      [
        "Riesgos",
        "Errores en los contratos, pérdida del respaldo de una stablecoin o fraudes. Por eso conviene investigar antes de usar cualquier servicio.",
      ],
    ],
  },
];

// Estado inicial de la usuaria de ejemplo (coincide con los datos de prueba de la base de datos).
export const USUARIO_DEMO = {
  nombre: "Laura Gómez",
  correo: "laura.gomez@correo.com",
  contrasena: "Demo2026",
  saldo: 6697,
  posiciones: { BTC: 0.02, ETH: 0.4 },
  operaciones: [
    { id: 5, fecha: "2026-11-20T10:05:00", tipo: "VENTA", simbolo: "ETH", cantidad: 0.1, precio: 3650 },
    { id: 4, fecha: "2026-11-05T14:40:00", tipo: "COMPRA", simbolo: "ETH", cantidad: 0.5, precio: 3520 },
    { id: 1, fecha: "2026-11-03T09:15:00", tipo: "COMPRA", simbolo: "BTC", cantidad: 0.02, precio: 95400 },
  ],
  leidas: ["que-es-una-criptomoneda"],
};

// ---------------------------------------------------------------------------------------
// Series de precio por periodo para el gráfico del detalle (RF04).
// ---------------------------------------------------------------------------------------

export const PERIODOS = {
  "1 D": { etiquetas: ["00 h", "04 h", "08 h", "12 h", "16 h", "20 h", "Ahora"], amplitud: 0.015 },
  "7 D": { etiquetas: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Hoy"], amplitud: null },
  "1 M": { etiquetas: ["-30 d", "-25 d", "-20 d", "-15 d", "-10 d", "-5 d", "Hoy"], amplitud: 0.08 },
  "1 A": { etiquetas: ["Dic", "Feb", "Abr", "Jun", "Ago", "Oct", "Hoy"], amplitud: 0.35 },
};

/** Generador pseudoaleatorio con semilla: la misma moneda y periodo dan siempre la misma serie. */
function aleatorioConSemilla(texto) {
  let semilla = [...texto].reduce((h, letra) => (h * 31 + letra.charCodeAt(0)) >>> 0, 7);
  return () => {
    semilla = (semilla * 1664525 + 1013904223) >>> 0;
    return semilla / 2 ** 32;
  };
}

/**
 * Devuelve { datos, etiquetas } del periodo pedido, terminando en el precio actual.
 * El periodo de 7 días usa el historial de referencia; los demás son series ilustrativas
 * (el back-end las obtendrá del histórico de CoinGecko).
 */
export function serieDePrecios(cripto, periodo, precioActual) {
  const { etiquetas, amplitud } = PERIODOS[periodo];
  if (amplitud === null) {
    const factor = precioActual / cripto.historial.at(-1);
    return { datos: cripto.historial.map((v) => v * factor), etiquetas };
  }
  if (cripto.simbolo === "USDT") return { datos: etiquetas.map(() => precioActual), etiquetas };
  const azar = aleatorioConSemilla(cripto.simbolo + periodo);
  const datos = [precioActual];
  for (let i = 1; i < etiquetas.length; i += 1) {
    const cambio = (azar() - 0.5) * 2 * (amplitud / 3);
    datos.unshift(datos[0] * (1 - cambio));
  }
  return { datos, etiquetas };
}
