import { useEffect, useState } from "react";
import { MorphIcon } from "morphicons/react";
import { Loader2, Plus, Save } from "lucide";
import type { Category, Recipe } from "../types";
import { cn } from "../utils/cn";
import Button from "./Button";
import Input from "./Input";
import { Check, ChevronDown, Sprout } from "lucide-react";

type RecipeFormProps = {
    onSubmit?: (data: Omit<Recipe, 'id'>) => Promise<void>;
    editingRecipe?: Recipe; // la ricetta che sto modificando: se c'è, il form si riempie e il bottone dice "Salva"
    onCancel?: () => void; // la funzione che parte quando clicco "Annulla modifiche": me la passa la pagina
    categories: Category[]; // le categorie per la tendina: me le passa la pagina
    existingTitles: string[]; // i titoli delle ricette già salvate, solo per controllare i doppioni
}

// quello che scrivo nel form: tutti i campi della ricetta tranne l'id
type Values = Omit<Recipe, 'id'>;

// come parte il form: tutto in un oggetto solo (valori, errori, già inviato?/sta salvando?)
const defaultState = {
    isSubmitting: false, // parte false; diventa true mentre aspetto la risposta del server (rotellina e bottone bloccato)
    values: {
        title: "",
        minutes: 0,
        servings: 0,
        difficulty: 'facile',
        vegetarian: false,
        categoryId: "",
    } as Values,
    errors: {
        title: [] as string[],
        minutes: [] as string[],
        servings: [] as string[],
        categoryId: [] as string[],
    },
    submitted: false, // diventa true al primo invio: da lì gli errori si aggiornano a ogni tasto
}

const RecipeForm = ({ onSubmit, editingRecipe, onCancel, categories, existingTitles }: RecipeFormProps) => {
    const [formState, setFormState] = useState(defaultState);

    // quando arriva (o cambia) la ricetta da modificare, riempio il form con i suoi valori
    useEffect(() => {
        // se sto aggiungendo non c'è niente da riempire quindi esco
        if (!editingRecipe) return;
        setFormState({
            ...defaultState,
            values: {
                title: editingRecipe.title,
                minutes: editingRecipe.minutes,
                servings: editingRecipe.servings,
                difficulty: editingRecipe.difficulty,
                vegetarian: editingRecipe.vegetarian,
                categoryId: editingRecipe.categoryId,
            },
        });
    }, [editingRecipe])

    // controlla i valori e restituisce gli errori di ogni campo
    function validate(values: Values) {
        let errors = { ...defaultState.errors };

        // TITOLO
        if (!values.title.trim()) {
            errors = { ...errors, title: ['Il titolo è obbligatorio'] };
        }
        // confronto in minuscolo e senza spazi ai lati, così "Carbonara" e " carbonara " sono lo stesso titolo
        else if (existingTitles.some(t => t.trim().toLowerCase() === values.title.trim().toLowerCase())) {
            errors = { ...errors, title: ['Esiste già una ricetta con questo titolo'] };
        }

        // MINUTI
        if (values.minutes <= 0) {
            errors = { ...errors, minutes: ['Inserisci un numero maggiore di 0'] };
        }

        // PERSONE
        if (values.servings <= 0) {
            errors = { ...errors, servings: ['Inserisci un numero maggiore di 0'] };
        }

        // CATEGORIA
        if (!values.categoryId) {
            errors = { ...errors, categoryId: ['Scegli una categoria'] };
        }

        return errors;
    }

    // una sola funzione per aggiornare qualsiasi campo: riceve tutti i valori del form sia quelli aggiornati che quelli non modificati
    function updateField(values: Values) {
        setFormState(prev => ({
            ...prev,
            values,
            // prima del primo invio non mostro errori, dopo li ricalcolo a ogni modifica e spariscono quando sono corretti
            errors: prev.submitted ? validate(values) : prev.errors,
        }))
    }

    async function saveRecipe(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault(); // la pagina non si ricarica

        const errors = validate(formState.values);

        // se almeno un campo ha errori, li mostro e mi fermo
        if (Object.values(errors).some(arr => arr.length)) {
            setFormState(prev => ({ ...prev, errors, submitted: true }));
            return;
        }

        // inizio a salvare: la rotellina gira
        setFormState(prev => ({ ...prev, isSubmitting: true }));
        // passo i dati alla pagina e aspetto che il backend risponda
        await onSubmit?.({ ...formState.values, title: formState.values.title.trim() });
        // fermo la rotellina e tengo quello che ho scritto: se il salvataggio non riesce posso riprovare
        setFormState(prev => ({ ...prev, isSubmitting: false }));
    }

    // true se almeno un campo ha degli errori
    const hasErrors = Object.values(formState.errors).some(arr => arr.length > 0);

    return (
        // card: sfondo bianco, bordo e angoli arrotondati, come le ricette della lista
        <form onSubmit={saveRecipe} className="flex flex-col gap-5 rounded-xl border border-stone-200 bg-white p-6 dark:border-stone-700 dark:bg-stone-800">
            <div>
                <p className="font-semibold mb-2">Titolo</p>
                <Input
                    placeholder="Per esempio: Pasta al pomodoro"
                    value={formState.values.title}
                    onChange={(valore) => updateField({ ...formState.values, title: valore })}
                    errors={formState.errors.title}
                />
            </div>

            {/* minuti e persone uno accanto all'altro */}
            <div className="flex gap-3">
                <div className="flex-1">
                    <p className="font-semibold mb-2">Minuti</p>
                    <Input
                        placeholder="0"
                        type="number"
                        // || "" --> se è 0 il campo conta come vuoto: si vede lo 0 grigio del placeholder, e scrivendo non resta lo 0 davanti
                        value={formState.values.minutes || ""}
                        onChange={(valore) => updateField({ ...formState.values, minutes: +valore })}
                        errors={formState.errors.minutes}
                    />
                </div>
                <div className="flex-1">
                    <p className="font-semibold mb-2">Persone</p>
                    <Input
                        placeholder="0"
                        type="number"
                        value={formState.values.servings || ""}
                        onChange={(valore) => updateField({ ...formState.values, servings: +valore })}
                        errors={formState.errors.servings}
                    />
                </div>
            </div>

            <div>
                <p className="font-semibold mb-2">Categoria</p>
                {/* relative --> la freccetta (absolute) si posiziona dentro la tendina */}
                <div className="relative">
                    {/* appearance-none --> tolgo la freccetta del browser e metto la mia */}
                    <select
                        value={formState.values.categoryId}
                        onChange={(e) => updateField({ ...formState.values, categoryId: e.target.value })}
                        className={cn(
                            "appearance-none bg-stone-200/60 rounded-lg w-full py-2 px-4 cursor-pointer dark:bg-stone-700",
                            // bordo rosso se c'è l'errore della categoria, come negli Input
                            formState.errors.categoryId.length > 0 && "border-2 border-red-500"
                        )}
                    >
                        <option value="">Scegli una categoria</option>
                        {categories.map(category =>
                            <option key={category.id} value={category.id}>{category.name}</option>
                        )}
                    </select>
                    {/* la freccetta: a destra, centrata in altezza
                        pointer-events-none --> il clic passa alla tendina sotto */}
                    <ChevronDown className="size-5 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-stone-500 dark:text-stone-400" />
                </div>
                {/* errore sotto la tendina, come negli Input */}
                {formState.errors.categoryId.map(error => <p key={error} className="text-red-600 text-sm mt-1 px-4 dark:text-red-400">{error}</p>)}
            </div>

            {/* difficoltà: questi tre NON inviano il form */}
            <div>
                <p className="font-semibold mb-2">Difficoltà</p>
                <div className="flex gap-2">
                    <Button
                        variant="secondary"
                        // ring-2 --> un bordo che non cambia la grandezza del bottone
                        className={cn(
                            "enabled:hover:bg-yellow-100 enabled:hover:text-yellow-800 enabled:hover:ring-2 enabled:hover:ring-yellow-400 dark:enabled:hover:bg-yellow-900/40 dark:enabled:hover:text-yellow-200",
                            formState.values.difficulty === 'facile' && "bg-yellow-100 text-yellow-800 ring-2 ring-yellow-400 dark:bg-yellow-900/40 dark:text-yellow-200"
                        )}
                        onClick={() => updateField({ ...formState.values, difficulty: 'facile' })}
                    >
                        Facile
                    </Button>
                    <Button
                        variant="secondary"
                        className={cn(
                            "enabled:hover:bg-orange-100 enabled:hover:text-orange-800 enabled:hover:ring-2 enabled:hover:ring-orange-400 dark:enabled:hover:bg-orange-900/40 dark:enabled:hover:text-orange-200",
                            formState.values.difficulty === 'media' && "bg-orange-100 text-orange-800 ring-2 ring-orange-400 dark:bg-orange-900/40 dark:text-orange-200"
                        )}
                        onClick={() => updateField({ ...formState.values, difficulty: 'media' })}
                    >
                        Media
                    </Button>
                    <Button
                        variant="secondary"
                        className={cn(
                            "enabled:hover:bg-red-100 enabled:hover:text-red-800 enabled:hover:ring-2 enabled:hover:ring-red-400 dark:enabled:hover:bg-red-900/40 dark:enabled:hover:text-red-200",
                            formState.values.difficulty === 'difficile' && "bg-red-100 text-red-800 ring-2 ring-red-400 dark:bg-red-900/40 dark:text-red-200"
                        )}
                        onClick={() => updateField({ ...formState.values, difficulty: 'difficile' })}
                    >
                        Difficile
                    </Button>
                </div>
            </div>

            {/* label --> cliccando anche sulla scritta o sulla fogliolina si spunta la casella */}
            <label className="flex items-center gap-2 cursor-pointer font-semibold w-fit">
                {/* relative --> la spunta (absolute) si mette esattamente sopra la casella, dentro questo span */}
                <span className="relative flex">
                    <input
                        type="checkbox"
                        // appearance-none --> tolgo la casella del browser e la disegno io: angoli arrotondati, bordo spesso, verde quando è spuntata
                        className="appearance-none size-5 rounded-md border-2 border-stone-400 checked:bg-green-700 checked:border-green-700 cursor-pointer dark:border-stone-500"
                        checked={formState.values.vegetarian}
                        onChange={() => updateField({ ...formState.values, vegetarian: !formState.values.vegetarian })}
                    />
                    {/* Check --> spunta bianca sopra la casella, solo quando è spuntata
                        pointer-events-none --> l'icona ignora il clic, che arriva alla casella sotto*/}
                    {formState.values.vegetarian && <Check className="absolute inset-0 size-5 p-0.5 text-white pointer-events-none" strokeWidth={3} />}
                </span>
                Vegetariana
                <Sprout className="size-5 text-green-600" strokeWidth={2.5} />
            </label>

            <div className="flex gap-2 justify-center">
                {/* invia il form (anche premendo Invio): disattivato mentre salva oppure se ci sono errori */}
                <Button
                    type="submit"
                    variant="primary"
                    disabled={formState.isSubmitting || hasErrors}
                    className="w-fit"
                >
                    <MorphIcon
                        className={cn('size-5', formState.isSubmitting && 'animate-spin')}
                        // rotellina mentre salva, altrimenti dischetto (se modifico) o + (se è nuova)
                        icon={formState.isSubmitting ? Loader2 : editingRecipe ? Save : Plus}
                    />
                    {editingRecipe ? 'Salva modifiche' : 'Aggiungi ricetta'}
                </Button>

                {/* Annulla: solo quando modifico, NON invia il form */}
                {editingRecipe &&
                    <Button variant="tertiary" disabled={formState.isSubmitting} onClick={onCancel}>
                        Annulla modifiche
                    </Button>}
            </div>
        </form>
    )
}

export default RecipeForm