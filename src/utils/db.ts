import mongoose from "mongoose"

const IdValidId = (id: string) => {
  return mongoose.Types.ObjectId.isValid(id)
}

export { IdValidId } 