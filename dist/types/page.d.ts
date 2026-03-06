export interface ICreateSeoPage {
    name: string;
    url: string;
    type: string;
    active: boolean;
}
export interface IUpdateSeoPage extends Partial<ICreateSeoPage> {
    pageId: string;
}
export interface IActiveSeoPage extends Pick<IUpdateSeoPage, 'active'> {
    pageId: string;
}
export interface IListSeoPage extends Partial<Omit<ICreateSeoPage, 'url'>> {
    page?: number;
    sort?: string;
    limit?: number;
}
