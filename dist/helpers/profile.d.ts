declare const findProfileByAddress: (address: string) => Promise<any>;
declare const pathAvatar: (index?: number) => string;
declare const avatarList: () => string[];
export { findProfileByAddress, pathAvatar, avatarList };
