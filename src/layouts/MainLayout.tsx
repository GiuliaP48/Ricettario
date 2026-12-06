import { Link, Outlet } from "react-router";
import { BookOpenText, CalendarDays } from "lucide-react";
import { useWeek } from "../context/WeekContext";

// MainLayout --> la cornice comune a tutte le pagine: l'intestazione sopra, la pagina sotto
const MainLayout = () => {
    // week --> le ricette della settimana, prese dal context
    const { week } = useWeek();

    // reduce --> sommo i minuti di tutte le ricette della settimana, partendo da 0
    const totalMinutes = week.reduce((somma, recipe) => somma + recipe.minutes, 0);

    return (
        <div className="min-h-screen bg-stone-50 text-stone-800">
            <header className="bg-green-700 text-white">
                <div className="flex items-center justify-between px-8 py-4">
                    {/* Link --> cliccando il titolo torno alla lista */}
                    <Link to={'/'} className="flex items-center gap-3 font-bold text-2xl italic">
                        <BookOpenText />
                        Ricettario
                    </Link>

                    {/* la settimana: quante ricette e quanti minuti in tutto */}
                    <span className="flex items-center gap-2 rounded-full bg-white text-green-800 px-4 py-1 text-sm font-semibold">
                        <CalendarDays className="size-4" />
                        {/* con 1 scrivo "ricetta", con 0 o più di 1 "ricette" */}
                        {week.length} {week.length === 1 ? 'ricetta' : 'ricette'} · {totalMinutes} min
                    </span>
                </div>
            </header>

            {/* Outlet --> qui la pagina dei children che corrisponde all'indirizzo */}
            <main className="max-w-3xl mx-auto p-6">
                <Outlet />
            </main>
        </div>
    )
}

export default MainLayout