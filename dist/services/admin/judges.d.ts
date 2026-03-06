import { IJudgesDetail, IJudgesProfileList, IUpadateStatusJudges } from "../../types/judges";
declare const updateStatusJudges: (data: IUpadateStatusJudges) => Promise<{
    data: {
        _id: any;
        status: any;
    };
}>;
declare const judgesDetail: (data: IJudgesDetail) => Promise<{
    data: {
        judgesId: any;
        profileId: any;
        firstName: any;
        lastName: any;
        phone: any;
        status: any;
        profilePhoto: any;
        citizenPhoto: any;
        email: any;
        linkIn: any;
        imageLinkin: any;
        verifyCodePhoto: any;
        verifyCode: any;
        address: any;
        role: any;
        image: any;
        createdAt: number;
        updatedAt: number;
    };
}>;
declare const judgesProfileList: (data: IJudgesProfileList) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
export { updateStatusJudges, judgesDetail, judgesProfileList };
