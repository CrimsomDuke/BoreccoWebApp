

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