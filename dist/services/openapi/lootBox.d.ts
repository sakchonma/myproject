import { ICreateLootBox, ICreateLootboxOpenKey, IListLootboxKeyUser, IListLootboxProject, IDetailLootboxProject, IListLootboxProjectKey, IListLootboxUserItem, IListLootboxProjectUserItem, IDetailLootboxProjectKey, IDetailLootboxProjectItemUser, ICategoryLootbox, IListTransactionEvent, IDetailBalance, IUpdateLootBoxProfile, IDetailProfileUser, IStatusLootboxProject, IItemRandom, IListLootBoxItem, IListLootBoxUser, IListLootboxRandomHistory, IDetailRandomLootBox } from "../../types/lootBox";
declare const createLootBox: (data: ICreateLootBox) => Promise<{
    data: {
        lootboxId: any;
        message: string;
    };
}>;
declare const generateKeyOpen: (data: ICreateLootboxOpenKey) => Promise<{
    data: {
        boxId: string;
        keyFor: any[];
        description: string;
    };
}>;
declare const listLootboxKeyUser: (data: IListLootboxKeyUser) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listLootboxProject: (data: IListLootboxProject) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailLootboxProject: (data: IDetailLootboxProject) => Promise<{
    data: any;
}>;
declare const listLootboxProjectKey: (data: IListLootboxProjectKey) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: {};
}>;
declare const listLootboxUserItem: (data: IListLootboxUserItem) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listLootboxProjectItemUser: (data: IListLootboxProjectUserItem) => Promise<{
    data: {
        box: any;
        items: any[];
    }[];
}>;
declare const detailLootboxProjectKey: (data: IDetailLootboxProjectKey) => Promise<{
    data: {
        box: any;
        Item: any[];
    } | {
        box?: undefined;
        Item?: undefined;
    };
}>;
declare const detailLootboxProjectItemUser: (data: IDetailLootboxProjectItemUser) => Promise<{
    data: {
        box: any;
        Item: any[];
    } | {
        box?: undefined;
        Item?: undefined;
    };
}>;
declare const categoryLootbox: (data: ICategoryLootbox) => Promise<{
    data: any;
}>;
declare const listTransactionEvent: (data: IListTransactionEvent) => Promise<{
    count: number;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailBalance: (data: IDetailBalance) => Promise<{
    data: {
        address: any;
        balance: any;
        currency: any;
        createdAt: number;
        updatedAt: number;
    };
} | {
    data: {
        address?: undefined;
        balance?: undefined;
        currency?: undefined;
        createdAt?: undefined;
        updatedAt?: undefined;
    };
}>;
declare const updateLootBoxProfile: (data: IUpdateLootBoxProfile) => Promise<{
    data: {
        message: string;
    };
}>;
declare const detailProfileUser: (data: IDetailProfileUser) => Promise<{
    data: {
        banner: any;
        image: any;
        description: any;
        totalKey: any;
        usedKey: any;
        remainingKey: number;
    };
}>;
declare const statusLootboxProject: (data: IStatusLootboxProject) => Promise<{
    data: any;
}>;
declare const itemRandom: (data: IItemRandom) => Promise<{
    data: {
        item: any[];
    };
}>;
declare const listLootBoxItem: (data: IListLootBoxItem) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listLootBoxUser: (data: IListLootBoxUser) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const listLootboxRandomHistory: (data: IListLootboxRandomHistory) => Promise<{
    count: any;
    current: number;
    limit: number;
    data: any[];
}>;
declare const detailRandomLootBox: (data: IDetailRandomLootBox) => Promise<{
    data: {
        address: any;
        requestId: any;
        box: {
            _id: any;
            boxId: any;
            name: any;
            description: any;
            image: any;
            key: any;
        };
        item: any;
    };
}>;
export { createLootBox, listLootboxKeyUser, generateKeyOpen, listLootboxProject, detailLootboxProject, listLootboxProjectKey, listLootboxUserItem, listLootboxProjectItemUser, detailLootboxProjectKey, detailLootboxProjectItemUser, categoryLootbox, listTransactionEvent, detailBalance, updateLootBoxProfile, detailProfileUser, statusLootboxProject, itemRandom, listLootBoxItem, listLootBoxUser, listLootboxRandomHistory, detailRandomLootBox };
