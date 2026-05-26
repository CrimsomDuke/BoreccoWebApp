

export interface SeasonRankingListDTO {
    pageNumber: number;
    pageSize: number;
    totalCount: number;
    items: SeasonRankingDTO[];
    currentUserRanking?: SeasonRankingDTO;
}

export interface SeasonRankingDTO {
    id : string;
    seasonName : string;
    userId : string;
    userName : string;
    seasonScore : number;
    position : number;
}

export interface SeasonDTO {
    seasonName: string;
    finished: boolean;
}