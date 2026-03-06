import mongoose from "mongoose";
declare const genHash: (address: any, pri_key: any) => Promise<mongoose.Document<any, any, any>[]>;
declare const addHash: (address: any, hash2: any, id: any, status: any) => Promise<mongoose.Document<any, any, any>[]>;
declare const findId: () => Promise<any>;
declare const getAvailablePrivKeyAndSetStatus: (ABI: any, gasPrice: any) => Promise<{
    _Id1: any;
    ID1: any;
    privKey: any;
    address: any;
    gas: number;
}>;
declare const setPrivStatus: (id: any, _status: any) => Promise<any>;
declare const getWorker: () => Promise<{
    _Id1: any;
    ID1: any;
    privKey: any;
    address: any;
}>;
export { addHash, findId, getAvailablePrivKeyAndSetStatus, setPrivStatus, genHash, getWorker };
