import { createContext } from "react";

/**
 * Objeto de contexto global. Está en un archivo aparte para que AppContext.jsx exporte
 * solo componentes (requisito de la recarga rápida de Vite).
 */
export const AppContext = createContext(null);
