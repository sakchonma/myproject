import { IProjectActive } from "../../../types/project";
declare const setActiveProject: (data: IProjectActive) => Promise<{
    data: {
        _id: any;
        active: any;
    };
}>;
declare const setActiveAllProject: (data: IProjectActive) => Promise<{
    data: {
        message: string;
    };
}>;
export { setActiveProject, setActiveAllProject };
