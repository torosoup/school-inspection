import { createContext } from "react";

// The data DataProvider loads once and shares with every page.
// In its own file, so DataProvider and the hooks in schools.js, 
// goals.js and so on can import it without importing each other.
export const DataContext = createContext(null);
