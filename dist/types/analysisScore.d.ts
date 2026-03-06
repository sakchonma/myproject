import { Schema, Types, ObjectId } from "mongoose";
export interface ICreateSystemScore {
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
    paper_tokenomis?: Number;
    paper_introduction?: Number;
    paper_team?: Number;
    paper_roadmap?: Number;
    roadmap_period?: Number;
    roadmap_detail?: Number;
    roadmap_suitability?: Number;
}
export interface IDetailSystemScore {
    projectTempId?: ObjectId | Types.ObjectId | Schema.Types.ObjectId | string;
}
