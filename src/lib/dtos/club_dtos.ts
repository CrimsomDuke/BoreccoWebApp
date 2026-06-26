import type { UserDTO } from "./user_dtos";


export interface ClubDTO {
    id : string;
    name : string;
    code: string;
    description: string;
    membersCount: number;
    totalScore : number;
    hexRepresentativeColor: string;
}

export interface CreateClubDTO {
    name : string;
    description: string;
    hexRepresentativeColor: string;
    creatorId : string;
}

export interface ClubPageDTO {
    club : ClubDTO;
    topMembers : PagedBasedResultDTO<UserDTO>;
    amIMember : boolean;
}