import mongoose from "mongoose"
import {
  RefreshToken
} from "../types/refreshToken"
const { Schema } = mongoose

const RefreshTokenSchema = new Schema<RefreshToken>({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  token: String,
  expires: Date,
  created: {
    type: Date,
    default: Date.now
  },
  createdByIp: String,
  revoked: Date,
  revokedByIp: String,
  replacedByToken: String
})

RefreshTokenSchema.virtual('isExpired').get(function (this: RefreshToken) {
  return new Date().getTime() >= Number(this.expires)
})

RefreshTokenSchema.virtual('isActive').get(function (this: RefreshToken) {
  return !this.revoked && !this.isExpired;
})

RefreshTokenSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.id;
    delete ret.profile;
  }
})

const RefreshToken = mongoose.model<RefreshToken>('RefreshToken', RefreshTokenSchema)
export default RefreshToken