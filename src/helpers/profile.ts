import { AVATAR_COUNT } from "../consts/profile";
import ProfileModel from "../models/profile";

const findProfileByAddress = async (address: string) => {
  try {
    const getProfile = await ProfileModel.findOne({ address: address }).lean()
    if (!getProfile) {
      throw `This user could not be found.`
    }

    return getProfile

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const pathAvatar = (index: number = 1) => {
  return process.env.AWS_URL+ "avatar/avatar_"+ index +".jpg"
}

const avatarList = () => {
  const avatars: string[] = []
  for(let i = 1; i <= AVATAR_COUNT; i++){
    const url = pathAvatar(i)
    avatars.push(url);
  }
  return avatars;
}

export {
  findProfileByAddress,
  pathAvatar,
  avatarList
}