import {
  IListTeamInvestor
} from "../../types/investor"
import PermissionModel from "../../models/permission"
import { FEATURE } from "../../consts/permission"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listTeamInvestor = async (data: IListTeamInvestor) => {
  try {
    const result = await PermissionModel.aggregate(
      [
        {
          $match: {
            profile: ObjectId(data.userId),
            feature: FEATURE[3]
          }
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "representative",
            "foreignField": "_id",
            "as": "representative"
          }
        },
        { "$unwind": { "path": "$representative", "preserveNullAndEmptyArrays": true } },
        {
          $project: {
            _id: '$representative._id',
            image: '$representative.image',
            name: '$representative.name',
            email: '$representative.email',
          }
        }
      ]
    )

    return {
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listTeamInvestor
}
