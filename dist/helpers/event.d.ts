import mongoose from "mongoose";
export declare const fetchEventId: (feature: string, eventName: string) => Promise<mongoose.Types.ObjectId>;
export declare const getEventId: (feature: string, eventName: string) => Promise<any>;
