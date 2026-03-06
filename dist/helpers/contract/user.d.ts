declare const addUser: (userAddress: string, role: number) => Promise<unknown>;
declare const verifyUser: (address: string) => Promise<unknown>;
declare const updateUserRole: (userAddress: string, role: number) => Promise<unknown>;
export { addUser, updateUserRole, verifyUser };
