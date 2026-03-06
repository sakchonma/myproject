import ProjectModel from "../models/project"
import VoteAvgProjectModel from "../models/voteAvgProject"

const calculateProjectRating = async () => {
  try {
    const agendaEnv = process.env.AGENDA || null
    // Check if the agenda from ENV is equal to one or not.
    if (agendaEnv == "1") {
      // Search for information table VoteAvg in databases with active status and sum rating, totalVote and count voting
      const totalRating = await VoteAvgProjectModel.aggregate(
        [
          {
            $match: {
              active: true,
            }
          },
          {
            $group:
              {
                _id: "$project",
                sumRating: {$sum: "$rating"},
                totalVote: {$sum: 1},
                sumCountVoting: {$sum: "$countVoting"},
              }
          }
        ]
      )

      // Find project all in DB
      const allProject = await ProjectModel.find()

      // start for loop
      for (let index = 0; index < allProject.length; index++) {
        // Set project id follow the new index every time at loop.
        const projectId = allProject[index]._id

        //Find an index rating that is equal to projectId
        const indexRole = totalRating.findIndex((rating: any) => {
          return rating._id.toString() === projectId.toString()
        })

        // if indexRole where search is less than 0,
        // Will findOneAnd rating = 0, countVoting = 0 and updatedAt = curren time
        if (indexRole < 0) {
          await ProjectModel.findOneAndUpdate({
            _id: projectId
          }, {
            rating: 0,
            countVoting: 0,
            updatedAt: new Date().getTime(),
          }, {
            returnOriginal: false
          })
          // await ProjectModel.findOneAndUpdate({
          //   _id: projectId
          // }, {
          //   rating: totalRating[indexRole] ?
          //     (totalRating[indexRole].sumRating / totalRating[indexRole].totalVote).toFixed(2) : 0,
          //   countVoting: totalRating[indexRole] ? totalRating[indexRole].sumCountVoting : 0,
          // }, {
          //   returnOriginal: false
          // })
        } else {
          // if indexRole where search is more than 0,
          // Will findOneAndUpdate rating, countVoting = data in table VoteAvg and updatedAt = curren time
          await ProjectModel.findOneAndUpdate({
            _id: projectId
          }, {
            rating: totalRating[indexRole] ?
              (totalRating[indexRole].sumRating / totalRating[indexRole].totalVote).toFixed(2) : 0,
            countVoting: totalRating[indexRole] ? totalRating[indexRole].sumCountVoting : 0,
            updatedAt: new Date().getTime(),
          }, {
            returnOriginal: false
          })
        }
      }
      // End for loop
    }
    return true
  } catch (error) {
    return false
  }
}

export {
  calculateProjectRating
}