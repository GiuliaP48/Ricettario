// type di una categoria
export type Category = {
    id: string;
    name: string;
};

// type di una ricetta
export type Recipe = {
    id: string;
    title: string;
    minutes: number;
    servings: number;
    difficulty: 'facile' | 'media' | 'difficile';
    vegetarian: boolean;
    categoryId: string;
};