export declare const getUserLookupApi: (username: String) => Promise<{
    totalFollower: any;
    totalFollowing: any;
    totalTweet: any;
    totalListed: any;
} | {
    totalFollower: number;
    totalFollowing: number;
    totalTweet: number;
    totalListed: number;
}>;
export declare const getTotalTweetRecentApi: (username: String, period: String) => Promise<{
    recentRelated: any;
    totalRecentRelated: any;
} | {
    recentRelated: any[];
    totalRecentRelated: number;
}>;
