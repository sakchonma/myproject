declare const uploadFileToProfile: (id: string, file: any) => Promise<{
    data: {
        image: any;
    };
}>;
declare const uploadFileToS3: (id: string, folder: string, file: any) => Promise<{
    data: {
        url: any;
    };
}>;
declare const getFileFromS3: (folder: string) => Promise<{
    data: any[];
}>;
declare const changeUrlName: (data: any) => Promise<{
    data: {
        result: any[];
    };
}>;
declare const createAllUploadFolder: () => Promise<any[]>;
declare const updateFileFolder: () => Promise<any>;
declare const migrateAllFileFolder: () => Promise<{
    data: {
        folders: any;
    };
}>;
declare const migrateMediaTypeAndExtension: () => Promise<{
    status: string;
}>;
export { uploadFileToProfile, uploadFileToS3, getFileFromS3, changeUrlName, createAllUploadFolder, updateFileFolder, migrateAllFileFolder, migrateMediaTypeAndExtension, };
