import { createContext, use, useEffect, useState, type ReactNode } from "react";
import type { Recipe } from "../types";

// WeekContextType --> quello che il context dà a chi lo usa
type WeekContextType = {
    week: Recipe[]; // le ricette scelte per questa settimana
    addToWeek: (recipe: Recipe) => void; // aggiunge una ricetta, se non c'è già
    removeFromWeek: (id: string) => void; // toglie la ricetta con questo id
    updateInWeek: (recipe: Recipe) => void; // aggiorna la ricetta modificata, se è nella settimana
}

export const WeekContext = createContext<WeekContextType | undefined>(undefined);

type WeekProviderProps = {
    children: ReactNode;
}

const WeekProvider = ({ children }: WeekProviderProps) => {
    // week --> sta qui (non in una pagina) e parte dal localStorage: non si perde né cambiando pagina né ricaricando
    const [week, setWeek] = useState<Recipe[]>(JSON.parse(localStorage.getItem('week') || '[]'));

    // [week] --> ogni volta che la settimana cambia la salvo nel localStorage
    useEffect(() => {
        localStorage.setItem('week', JSON.stringify(week));
    }, [week])

    function addToWeek(recipe: Recipe) {
        // some --> se c'è già una ricetta con questo id mi fermo: la stessa ricetta non entra due volte
        if (week.some(r => r.id === recipe.id)) return;
        setWeek([...week, recipe]);
    }

    function removeFromWeek(id: string) {
        // filter --> tengo tutte le ricette tranne quella con questo id
        setWeek(week.filter(r => r.id !== id));
    }

    function updateInWeek(recipe: Recipe) {
        // map --> la ricetta con lo stesso id si aggiorna, le altre restano uguali
        setWeek(week.map(r => r.id === recipe.id ? recipe : r));
    }

    return (
        <WeekContext value={{
            week,
            addToWeek,
            removeFromWeek,
            updateInWeek,
        }}>{children}</WeekContext>
    )
}

export default WeekProvider

// useWeek --> hook custom: lo uso nei componenti per prendere la settimana
export function useWeek() {
    const context = use(WeekContext);
    if (!context) {
        throw new Error('useWeek deve essere usato da un componente che è all\'interno di <WeekProvider />')
    }
    return context;
}