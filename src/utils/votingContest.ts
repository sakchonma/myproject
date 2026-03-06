import VoteAvgProjectModel from "../models/voteAvgProject"
export const setVotingContestResponse = async (data?: any) => {
  if (!data) {
    return []
  }
  let votingContest = []
  for (let index = 0; index < data.length; index++) {
    votingContest.push({
      _id: data[index]._id,
      project: data[index].project,
      type: data[index].type,
      active: data[index].active,
      startTimeAt: (new Date(data[index].startTimeAt)).getTime(),
      endTimeAt: (new Date(data[index].endTimeAt)).getTime()
    })
  }
  return votingContest
}
export const setVotingContestResponseProduct = async (data?: any) => {
  if (!data) {
    return []
  }
  let votingContest = []
  for (let index = 0; index < data.length; index++) {
    if (data[index].project.length) {
      const ratingAvg = await VoteAvgProjectModel.findOne({
        project: data[index].project[0],
        votingContest: data[index]._id,
      })
      votingContest.push({
        _id: data[index]._id,
        project: data[index].project[0]._id,
        rating: ratingAvg ? ratingAvg.rating : 0,
        countVoting: ratingAvg ? ratingAvg.countVoting : 0,
        type: data[index].type,
        active: data[index].active,
        startTimeAt: (new Date(data[index].startTimeAt)).getTime(),
        endTimeAt: (new Date(data[index].endTimeAt)).getTime()
      })
    }
  }
  return votingContest
}