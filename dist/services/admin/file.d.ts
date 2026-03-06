import { IGetFileList, IGetFolderList, IGetMediaList } from "../../types/file";
declare const getFileList: (data: IGetFileList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const getFolderList: (data: IGetFolderList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any;
}>;
declare const getMediaList: (data: IGetMediaList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
export { getFileList, getFolderList, getMediaList };
