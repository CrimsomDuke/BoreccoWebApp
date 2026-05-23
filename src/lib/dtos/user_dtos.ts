interface UserAchievementDTO {
    id: string;
    name: string;
    description: string;
}

interface UserDTO{
    id: string;
    username: string;
    email: string;
    isAdmin: boolean;
    score: number;
    achievements: UserAchievementDTO[];
}

export type { UserDTO, UserAchievementDTO };