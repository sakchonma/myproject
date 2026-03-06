import mongoose from "mongoose";
import { RefreshToken } from "../types/refreshToken";
declare const RefreshToken: mongoose.Model<RefreshToken, {}, {}>;
export default RefreshToken;
