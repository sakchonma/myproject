import { IListDocument, IDetailDocumentTopicForUser } from "../../types/document";
declare const listDocument: (data: IListDocument) => Promise<{
    status: boolean;
    data: any[];
}>;
declare const detailDocumentTopic: (data: IDetailDocumentTopicForUser) => Promise<{
    data: any;
}>;
export { listDocument, detailDocumentTopic, };
