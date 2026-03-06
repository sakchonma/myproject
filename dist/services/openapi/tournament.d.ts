declare const tournamentDetail: (data: any) => Promise<{
    data: {
        stage: any[];
        table: any[];
    };
}>;
declare const listParticipant: (data: any) => Promise<{
    data: any;
}>;
declare const deleteParticipant: (data: any) => Promise<{
    data: {
        address: any;
        isDelete: boolean;
    };
}>;
declare const confirmParticipant: (data: any) => Promise<{
    data: {
        dataReturn: any[];
    };
}>;
declare const setScoreFreeForAll: (data: any) => Promise<{
    data: any[];
}>;
export { tournamentDetail, listParticipant, deleteParticipant, confirmParticipant, setScoreFreeForAll };
