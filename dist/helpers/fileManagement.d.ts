export declare const retrieveFolder: (pathFolder: string) => Promise<string>;
declare const uploadToS3: (file: any, path: string, id: string, folderId: string, fileExtension: string, mediaType: string) => Promise<{
    key: any;
    location: any;
}>;
declare const deleteFileInS3: (file: any) => Promise<void>;
declare const getDataJson: (folderName: string) => Promise<unknown>;
declare const listAllContents: (folderName: string) => Promise<any[]>;
declare const uploadToStorageProvider: (file: any, path: string, id: string, folderId?: string, fileExtension?: string, mediaType?: string) => Promise<{
    key: any;
    location: any;
}>;
export { uploadToS3, deleteFileInS3, getDataJson, listAllContents, uploadToStorageProvider };
