import mongoose from "mongoose";
declare const TournamentScore: mongoose.Model<mongoose.Document<any, any, any>, any, any>;
declare const getObjectId: () => mongoose.Types._ObjectId;
export { getObjectId, TournamentScore };
