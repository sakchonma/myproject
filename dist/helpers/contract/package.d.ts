declare const getContestPackageDistribution: (contestId: string) => Promise<unknown>;
declare const approvePackage: (packageId: string, contestId: string, projectId: string, userAddress: string) => Promise<unknown>;
declare const createPackageInContact: (packageId: string, votePortion: number, commentPortion: number, stakePortion: number, adminPortion: number, baseRewardPerVot: number, baseRewardPerComment: number) => Promise<unknown>;
declare const updatePackageInContract: (packageId: string, votePortion: number, commentPortion: number, stakePortion: number, adminPortion: number, baseRewardPerVot: number, baseRewardPerComment: number) => Promise<unknown>;
export { getContestPackageDistribution, approvePackage, createPackageInContact, updatePackageInContract };
