declare const DecryptedApiKey: (key: string) => Promise<string>;
declare const DecryptedTournament: (key: string) => Promise<string>;
declare const mapParticipantScore: (arrayScore: any, tournamentId: string) => Promise<any[]>;
declare const checkOpenApiKeyExists: (userId: any, feature: string) => Promise<boolean>;
export { DecryptedApiKey, DecryptedTournament, mapParticipantScore, checkOpenApiKeyExists };
