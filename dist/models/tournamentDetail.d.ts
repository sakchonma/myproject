import mongoose from "mongoose";
declare const getObjectId: () => mongoose.Types._ObjectId;
declare const TournamentDetail: mongoose.Model<mongoose.Document<any, any, any>, any, any>;
export { getObjectId, TournamentDetail };
