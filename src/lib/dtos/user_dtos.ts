import type { ClubDTO } from "./club_dtos";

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
    club: ClubDTO | null;
}

export type { UserDTO, UserAchievementDTO };