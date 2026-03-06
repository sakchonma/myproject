export declare const checkFeature: (feature: String) => Promise<boolean>;
export declare const checkPermissionByFeature: (representativeId: String, ownerId: String, feature: String) => Promise<boolean>;
export declare const GetAllOwnerIdByFeature: (representativeId: String, feature: String) => Promise<any>;
export declare const checkPermissionStatus: (status: string) => boolean;
export declare const checkFeatureArray: (features: Array<string>) => Promise<boolean>;
