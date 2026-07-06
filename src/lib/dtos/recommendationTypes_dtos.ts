

export interface RecommendationTypeDTO {
    name: string;
    description: string;
    colour: string;
    cost: number;
}

export interface RecommendationPreferencesDTO {
    bookId: string;
    categoriesIds: string[];
}

export const recommendationTypes: RecommendationTypeDTO[] = [
    {
        name: "Basic",
        description: "Basic recommendations, only pass a book that you already liked and get a list of similar books from a small set of books. Takes the least amount of time to generate recommendations.",
        colour: "bg-primary",
        cost: 50
    },
    {
        name: "Advanced",
        description: "Advanced recommendations, give it a book you liked and a set of categories to filter. Takes moderate time to generate recommendations.",
        colour: "bg-secondary",
        cost: 75
    },
    {
        name: "Complete",
        description: "Complete recommendations, with a book you liked and a set of categories to filter, it will generate recommendations from the entire database. Takes the most time to generate recommendations.",
        colour: "bg-success",
        cost: 100   
    }
]
