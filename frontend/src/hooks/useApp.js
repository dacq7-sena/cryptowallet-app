import { useContext } from "react";
import { AppContext } from "../context/contexto.js";

/** Hook propio para leer el estado global (sesión, precios y acciones) desde cualquier componente. */
export const useApp = () => useContext(AppContext);
