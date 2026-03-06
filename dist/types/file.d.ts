export interface IGetFileList {
    folder?: string;
    page?: number;
    limit?: number;
    sort?: string;
}
export interface IGetFilePaginateList {
    key?: any;
}
export interface IGetFolderList {
    page?: number;
    limit?: number;
}
export interface IGetMediaList {
    mediaType?: string;
    folder?: string;
    page?: number;
    limit?: number;
}
