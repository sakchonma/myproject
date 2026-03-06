import {
  loggerErrorService,
} from '../middlewares/log'
import {
  TYPE_GAME
} from '../consts/tournament'
import {
  ISetPointStage,
  ISetBetWin,
  ICloseBet
} from "../types/tournament"
import {
  TournamentStage as tournamentStageModel,
} from '../models/tournamentStage'
import {
  TournamentDetail as tournamentDetailModel,
} from '../models/tournamentDetail'
import {
  TournamentScore as TournamentScoreModel,
} from '../models/tournamentScore'
import {
  closeBettingTournament,
  createBettingTournament,
  setTournamentWinner
} from '../helpers/contract/betTournamentV2'
import { validateBettingError } from "../helpers/validateFunctionError"
import TourBetChooseModel from '../models/tournametBetChoose'
import mongoose from "mongoose"
import e from 'express'

const ObjectId = mongoose.Types.ObjectId

export const setPointStage = async (data: ISetPointStage) => {
  try {
    const dataDetailTour = await tournamentDetailModel.findOne({
      _id: data.tournamentId
    }).populate({
      path: 'profile',
      select: 'address'
    })
    switch (dataDetailTour.typeGame) {
      case TYPE_GAME[0]:
        return await setScoreSingleElimination(data, dataDetailTour.profile.address, dataDetailTour.isBet, dataDetailTour.contractBetting)
      case TYPE_GAME[1]:
        return await setScoreDoubleElimination(data, dataDetailTour.profile.address, dataDetailTour.isBet, dataDetailTour.contractBetting)
      case TYPE_GAME[2]:
        return await setPointsScored(data, dataDetailTour.profile.address, dataDetailTour.isBet, dataDetailTour.contractBetting)
      case TYPE_GAME[3]:
        return await setFreeForAll(data, dataDetailTour.profile.address, dataDetailTour.isBet, dataDetailTour.contractBetting)
      case TYPE_GAME[4]:
        return await setLeaderBoard(data)
      default:
        return false
    }
  } catch (error: any) {
    loggerErrorService("setPointStage:" + error.message ? error.message : error, 'STAGETOUR')
    throw error.message ? error.message : error
  }
}

export const setScoreSingleElimination = async (data: ISetPointStage, address: String, isBet: String, contractBetting: string) => {
  try {
    const isDraw = data.score[0].point == data.score[1].point ? true : false
    if (isDraw === true) {
      throw `Equal points cannot be set to type single elimination.`
    }
    const check = await tournamentStageModel.findOne({
      _id: data.stageId,
      tournamentId: data.tournamentId,
      $and: [{
        participantId: data.score[0].participantId
      }, {
        participantId: data.score[1].participantId
      }]
    })
    if (!check) {
      throw `stageId and participantId not match`
    }
    const checkStage = await tournamentStageModel.findOne({
      backStageId: data.stageId,
      tournamentId: data.tournamentId,
    })
    if (checkStage) {
      if (checkStage.isWinParticipantId) {
        throw `cannot update win`
      }
    }
    const isWinParticipantId = data.score[0].point > data.score[1].point ?
      data.score[0].participantId :
      data.score[1].participantId
    if (isWinParticipantId) {
      await setbetWin({
        isBet: data.isBet,
        tournamentId: data.tournamentId,
        stageId: data.stageId,
        winParticipantId: isWinParticipantId,
        contractBetting
      })
    }

    let arrayParticipantId = []
    let stageId = ""
    if (checkStage) {
      if (checkStage.backStageId.length == 1 && checkStage.participantId[0] != null) {
        // backStageId have 1 match
        // const getStageWin = await tournamentStageModel.findOne({
        //   _id: checkStage.backStageId[0]._id,
        // }).select({
        //   isWinParticipantId: 1,
        // })
        const checkPartici = await checkStage.participantId.findIndex((item) => {
          if (item != null) {
            return item.toString() == isWinParticipantId.toString() ? true : false
          } else {
            return false
          }
        })
        if (checkPartici == -1) {
          if (checkStage.participantId[0] != null) {
            arrayParticipantId.push({
              _id: checkStage.participantId[0]
            })
          }
          if (isWinParticipantId) {
            arrayParticipantId.push({
              _id: ObjectId(isWinParticipantId.toString())
            })
          }
        }
      } else {
        for (let index = 0; index < checkStage.backStageId.length; index++) {
          let getStageWin = null
          if (checkStage.backStageId[index]._id != data.stageId) {
            getStageWin = await tournamentStageModel.findOne({
              _id: checkStage.backStageId[index]._id,
            }).select({
              isWinParticipantId: 1,
            })
          }
          if (getStageWin && getStageWin.isWinParticipantId) {
            arrayParticipantId.push({
              _id: ObjectId(getStageWin.isWinParticipantId.toString())
            })
          }
          if (isWinParticipantId && (!getStageWin)) {
            arrayParticipantId.push({
              _id: ObjectId(isWinParticipantId.toString())
            })
          }
        }
      }
      if (isBet) {
        if (process.env.BETTING_TOURNAMENT_V3_ADDRESS) {
          if (arrayParticipantId[0] && arrayParticipantId[1]) {
            let arrayParticipantContract = []
            for (let indexParticipant = 0; indexParticipant < arrayParticipantId.length; indexParticipant++) {
              arrayParticipantContract.push(arrayParticipantId[indexParticipant]._id.toString())
            }
            const nextStage = await tournamentStageModel.findOne({
              backStageId: data.stageId,
              tournamentId: data.tournamentId,
            })
            stageId = nextStage._id.toString()
            const isCreateBet: any = await createBettingTournament(
              stageId.toString(),
              address.toString(),
              arrayParticipantContract,
              contractBetting
            )
            if (isCreateBet) {
              if (isCreateBet.status !== true) {
                await validateBettingError(isCreateBet.message, contractBetting)
              }
            } else {
              await tournamentStageModel.findOneAndUpdate({
                _id: data.stageId,
              }, {
                isWinParticipantId: null,
                point: [],
                participantId: [
                  { _id: data.score[0].participantId },
                  { _id: data.score[1].participantId }
                ],
                isDraw: isDraw,
                updatedAt: new Date().getTime(),
                isStart: false
              }, {
                returnOriginal: false
              })
              throw `Smart contract ERROR!`
            }
          } else {
            console.log('Smart contract next', arrayParticipantId)
          }
        }
      }

      const updateStage = await tournamentStageModel.findOneAndUpdate({
        backStageId: data.stageId,
        tournamentId: data.tournamentId,
      }, {
        participantId: arrayParticipantId,
        updatedAt: new Date().getTime(),
      })

      stageId = updateStage._id.toString()
    }

    await tournamentStageModel.findOneAndUpdate({
      _id: data.stageId,
    }, {
      isWinParticipantId: isWinParticipantId,
      point: [
        data.score[0].point,
        data.score[1].point
      ],
      participantId: [
        { _id: data.score[0].participantId },
        { _id: data.score[1].participantId }
      ],
      isDraw: isDraw,
      updatedAt: new Date().getTime(),
      isStart: true
    }, {
      returnOriginal: false
    })

    const lastMatch = await tournamentStageModel.find({
      tournamentId: data.tournamentId
    }, {
      match: 1
    }).sort({
      match: -1
    }).limit(1)
    if (check.match == lastMatch[0].match) {
      await tournamentDetailModel.findOneAndUpdate({
        _id: data.tournamentId
      }, {
        isEnd: true,
        updatedAt: new Date().getTime(),
      })
    }
    return true
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const setScoreDoubleElimination = async (data: ISetPointStage, address: String, isBet: String, contractBetting: string) => {
  try {
    const isDraw = data.score[0].point == data.score[1].point ? true : false
    if (isDraw === true) {
      throw `Equal points cannot be set to type double elimination.`
    }
    const check = await tournamentStageModel.findOne({
      _id: data.stageId,
      tournamentId: data.tournamentId,
      $and: [{
        participantId: data.score[0].participantId
      }, {
        participantId: data.score[1].participantId
      }]
    })
    if (!check) {
      throw `stageId and participantId not match`
    }

    //set win
    const isWinParticipantId = data.score[0].point > data.score[1].point ?
      data.score[0].participantId :
      data.score[1].participantId
    const isLoseParticipantId = data.score[0].point < data.score[1].point ?
      data.score[0].participantId :
      data.score[1].participantId

    if (isWinParticipantId) {
      await setbetWin({
        isBet: data.isBet,
        tournamentId: data.tournamentId,
        stageId: data.stageId,
        winParticipantId: isWinParticipantId,
        contractBetting
      })
    }

    const checkStage = await tournamentStageModel.find({
      backStageId: data.stageId,
      tournamentId: data.tournamentId,
    }).sort({
      match: 1
    })
    // loop set win and lose
    if (checkStage.length == 1) {
      //not final round
      if (checkStage[0].isWinParticipantId) {
        throw `cannot update win`
      }
      let arrayParticipantId = []

      if (checkStage[0].backStageId.length == 1 && checkStage[0].participantId[0] != null) {
        const checkPartici = await checkStage[0].participantId.findIndex((item) => {
          if (item != null) {
            return item.toString() == isWinParticipantId.toString() ? true : false
          } else {
            return false
          }
        })
        if (checkPartici == -1) {
          if (checkStage[0].participantId[0] != null) {
            arrayParticipantId.push({
              _id: checkStage[0].participantId[0]
            })
          }
          if (isWinParticipantId) {
            arrayParticipantId.push({
              _id: ObjectId(isWinParticipantId.toString())
            })
          }
        }
      } else {
        for (let index = 0; index < checkStage[0].backStageId.length; index++) {
          let getStageWin = null
          if (checkStage[0].backStageId[index]._id != data.stageId) {
            getStageWin = await tournamentStageModel.findOne({
              _id: checkStage[0].backStageId[index]._id,
            }).select({
              isWinParticipantId: 1,
            })
          }
          if (getStageWin && getStageWin.isWinParticipantId) {
            arrayParticipantId.push({
              _id: ObjectId(getStageWin.isWinParticipantId.toString())
            })
          }
          if (isWinParticipantId && (!getStageWin)) {
            arrayParticipantId.push({
              _id: ObjectId(isWinParticipantId.toString())
            })
          }
        }
      }
      if (isBet) {
        if (process.env.BETTING_TOURNAMENT_V3_ADDRESS) {
          if (arrayParticipantId[0] && arrayParticipantId[1]) {
            let arrayParticipantContract = []
            for (let indexParticipant = 0; indexParticipant < arrayParticipantId.length; indexParticipant++) {
              arrayParticipantContract.push(arrayParticipantId[indexParticipant]._id.toString())
            }
            const isCreateBet: any = await createBettingTournament(
              checkStage[0]._id.toString(),
              address.toString(),
              arrayParticipantContract,
              contractBetting
            )
            if (isCreateBet) {
              if (isCreateBet.status !== true) {
                await validateBettingError(isCreateBet.message, contractBetting)
              }
            } else {
              throw `Smart contract ERROR!`
            }
          } else {
            console.log('Smart contract next', arrayParticipantId)
          }
        }
      }
      await tournamentStageModel.findOneAndUpdate({
        backStageId: data.stageId,
        tournamentId: data.tournamentId,
      }, {
        participantId: arrayParticipantId,
        updatedAt: new Date().getTime(),
      })
    } else if (checkStage.length == 2) {
      let arrLoseParticipantId = []
      let arrWinParticipantId = []

      for (let index2 = 0; index2 < checkStage[0].backStageId.length; index2++) {

        let getStageOld = null
        getStageOld = await tournamentStageModel.findOne({
          _id: checkStage[0].backStageId[index2]._id,
        }).select({
          isWinParticipantId: 1,
          participantId: 1
        })

        if (getStageOld && (checkStage[0].backStageId[index2]._id != data.stageId)) {
          let findLose = []
          if (getStageOld.isWinParticipantId) {
            findLose = getStageOld.participantId.filter((item) => item._id.toString() != getStageOld.isWinParticipantId.toString())
          }
          findLose[0] ? arrLoseParticipantId.push({ _id: findLose[0] }) : null
          getStageOld.isWinParticipantId ? arrWinParticipantId.push({ _id: getStageOld.isWinParticipantId }) : null
        }
        else if (isWinParticipantId && getStageOld && (checkStage[0].backStageId[index2]._id == data.stageId)) {
          isLoseParticipantId ? arrLoseParticipantId.push({ _id: ObjectId(isLoseParticipantId.toString()) }) : null
          isWinParticipantId ? arrWinParticipantId.push({ _id: ObjectId(isWinParticipantId.toString()) }) : null
        }
      }

      //finals 3
      const stageLost = await tournamentStageModel.findOne({
        _id: checkStage[0]._id,
        tournamentId: data.tournamentId,
      })

      //finals
      const stageWin = await tournamentStageModel.findOne({
        _id: checkStage[1]._id,
        tournamentId: data.tournamentId,
      })

      if (isBet) {
        if (process.env.BETTING_TOURNAMENT_V3_ADDRESS) {
          if (arrLoseParticipantId[0] && arrLoseParticipantId[1]) {
            let arrayParticipantContract = []
            for (let indexParticipant = 0; indexParticipant < arrLoseParticipantId.length; indexParticipant++) {
              arrayParticipantContract.push(arrLoseParticipantId[indexParticipant]._id.toString())
            }
            const isCreateBet: any = await createBettingTournament(
              stageLost._id.toString(),
              address.toString(),
              arrayParticipantContract,
              contractBetting
            )
            if (isCreateBet) {
              if (isCreateBet.status !== true) {
                await validateBettingError(isCreateBet.message, contractBetting)
              }
            } else {
              throw `Smart contract ERROR!`
            }
          } else {
            console.log('Smart contract next', arrLoseParticipantId)
          }

          if (arrWinParticipantId[0] && arrWinParticipantId[1]) {
            let arrayParticipantContract = []
            for (let indexParticipant = 0; indexParticipant < arrWinParticipantId.length; indexParticipant++) {
              arrayParticipantContract.push(arrWinParticipantId[indexParticipant]._id.toString())
            }
            const isCreateBet: any = await createBettingTournament(
              stageWin._id.toString(),
              address.toString(),
              arrayParticipantContract,
              contractBetting
            )
            if (isCreateBet) {
              if (isCreateBet.status !== true) {
                await validateBettingError(isCreateBet.message, contractBetting)
              }
            } else {
              throw `Smart contract ERROR!`
            }
          } else {
            console.log('Smart contract next', arrWinParticipantId)
          }
        }
      }
      //finals 3
      await tournamentStageModel.findOneAndUpdate({
        _id: checkStage[0]._id,
        tournamentId: data.tournamentId,
      }, {
        participantId: arrLoseParticipantId,
        updatedAt: new Date().getTime(),
      })

      //finals
      await tournamentStageModel.findOneAndUpdate({
        _id: checkStage[1]._id,
        tournamentId: data.tournamentId,
      }, {
        participantId: arrWinParticipantId,
        updatedAt: new Date().getTime(),
      })
    }

    await tournamentStageModel.findOneAndUpdate({
      _id: data.stageId,
    }, {
      isWinParticipantId: isWinParticipantId,
      point: [
        data.score[0].point,
        data.score[1].point
      ],
      participantId: [
        { _id: data.score[0].participantId },
        { _id: data.score[1].participantId }
      ],
      isDraw: isDraw,
      updatedAt: new Date().getTime(),
      isStart: true
    }, {
      returnOriginal: false
    })
    //
    //set is end
    const lastMatch = await tournamentStageModel.find({
      tournamentId: data.tournamentId
    }, {
      match: 1,
      isWinParticipantId: 1
    }).sort({
      match: -1
    }).limit(2)
    if (lastMatch[0].isWinParticipantId && lastMatch[1].isWinParticipantId) {
      await tournamentDetailModel.findOneAndUpdate({
        _id: data.tournamentId
      }, {
        isEnd: true,
        updatedAt: new Date().getTime(),
      })
    }
    return true
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const isFinishedAll = async (tournamentId) => {
  try {
    const foundNotFinished = await tournamentStageModel.findOne({
      tournamentId: tournamentId,
      isStart: false
    })
      .select({ _id: 1 })
      .lean()

    if (foundNotFinished) {
      return false
    }

    return true
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const setPointsScored = async (data: ISetPointStage, address: String, isBet: String, contractBetting: string) => {
  try {
    const isDraw = data.score[0].point == data.score[1].point ? true : false
    const check = await tournamentStageModel.findOne({
      _id: data.stageId,
      tournamentId: data.tournamentId,
      $and: [{
        participantId: data.score[0].participantId
      }, {
        participantId: data.score[1].participantId
      }]
    })
    if (!check) {
      throw `stageId and participantId not match`
    }
    const dateTime = new Date().getTime()
    const isWinParticipantId = data.score[0].point > data.score[1].point ?
      data.score[0].participantId :
      data.score[1].participantId
    const isLoseParticipantId = data.score[0].point < data.score[1].point ?
      data.score[0].participantId :
      data.score[1].participantId
    if (isWinParticipantId) {
      await setbetWin({
        isBet: data.isBet,
        tournamentId: data.tournamentId,
        stageId: data.stageId,
        winParticipantId: isWinParticipantId,
        contractBetting
      })
    }

    await tournamentStageModel.findOneAndUpdate({
      _id: data.stageId,
    }, {
      isWinParticipantId: !isDraw ? isWinParticipantId : null,
      point: [
        data.score[0].point,
        data.score[1].point
      ],
      participantId: [
        { _id: data.score[0].participantId },
        { _id: data.score[1].participantId }
      ],
      isDraw: isDraw,
      updatedAt: dateTime,
      isStart: true
    }, {
      returnOriginal: false
    })
    const round = check.stage.split("round ")[1]
    if (!isDraw) {
      const findRoundWin = await TournamentScoreModel.findOne({
        participantId: isWinParticipantId,
        tournamentId: data.tournamentId,
        round: round
      })
      if (findRoundWin) {
        await TournamentScoreModel.findOneAndUpdate({
          participantId: isWinParticipantId,
          tournamentId: data.tournamentId,
          round: round
        }, {
          sumPoint: data.score[0].point > data.score[1].point ? data.score[0].point : data.score[1].point,
          countWin: 1,
          updatedAt: dateTime
        })
      } else {
        const saveData = new TournamentScoreModel({
          participantId: isWinParticipantId,
          tournamentId: data.tournamentId,
          round: round,
          sumPoint: data.score[0].point > data.score[1].point ? data.score[0].point : data.score[1].point,
          countWin: 1,
          createdAt: dateTime,
          updatedAt: dateTime
        })
        await saveData.save()
      }
      const findRoundLose = await TournamentScoreModel.findOne({
        participantId: isLoseParticipantId,
        tournamentId: data.tournamentId,
        round: round
      })
      if (findRoundLose) {
        await TournamentScoreModel.findOneAndUpdate({
          participantId: isLoseParticipantId,
          tournamentId: data.tournamentId,
          round: round
        }, {
          sumPoint: data.score[0].point < data.score[1].point ? data.score[0].point : data.score[1].point,
          countLose: 1,
          updatedAt: dateTime
        })
      } else {
        const saveData = new TournamentScoreModel({
          participantId: isLoseParticipantId,
          tournamentId: data.tournamentId,
          round: round,
          sumPoint: data.score[0].point < data.score[1].point ? data.score[0].point : data.score[1].point,
          countLose: 1,
          createdAt: dateTime,
          updatedAt: dateTime
        })
        await saveData.save()
      }

    } else {
      const findRoundWin = await TournamentScoreModel.findOne({
        participantId: data.score[0].participantId,
        tournamentId: data.tournamentId,
        round: round
      })
      if (findRoundWin) {
        await TournamentScoreModel.findOneAndUpdate({
          participantId: data.score[0].participantId,
          tournamentId: data.tournamentId,
          round: round
        }, {
          sumPoint: data.score[0].point,
          countDraw: 1,
          updatedAt: dateTime
        })
      } else {
        const saveData = new TournamentScoreModel({
          participantId: data.score[0].participantId,
          tournamentId: data.tournamentId,
          round: round,
          sumPoint: data.score[0].point,
          countDraw: 1,
          createdAt: dateTime,
          updatedAt: dateTime
        })
        await saveData.save()
      }
      const findRoundLose = await TournamentScoreModel.findOne({
        participantId: data.score[1].participantId,
        tournamentId: data.tournamentId,
        round: round
      })
      if (findRoundLose) {
        await TournamentScoreModel.findOneAndUpdate({
          participantId: data.score[1].participantId,
          tournamentId: data.tournamentId,
          round: round
        }, {
          sumPoint: data.score[1].point,
          countDraw: 1,
          updatedAt: dateTime
        })
      } else {
        const saveData = new TournamentScoreModel({
          participantId: data.score[1].participantId,
          tournamentId: data.tournamentId,
          round: round,
          sumPoint: data.score[1].point,
          countDraw: 1,
          createdAt: dateTime,
          updatedAt: dateTime
        })
        await saveData.save()
      }
    }
    await tournamentDetailModel.findOneAndUpdate({
      _id: data.tournamentId
    }, {
      currentRound: round,
      updatedAt: dateTime
    })
    //set is end
    const isFinished = await isFinishedAll(data.tournamentId)
    if (isFinished) {
      await tournamentDetailModel.findOneAndUpdate({
        _id: data.tournamentId
      }, {
        isEnd: true,
        updatedAt: dateTime
      })
    }
    return true
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const setFreeForAll = async (data: ISetPointStage, address: String, isBet: String, contractBetting: string) => {
  try {
    data.score.sort(function (a, b) {
      return b.point - a.point;
    })
    let arrayParticipant = []
    let arrayParticipantId = []
    let point = []
    const getParticipantData = await tournamentStageModel.findOne({
      _id: data.stageId,
      tournamentId: data.tournamentId,
    })
    if (!getParticipantData) {
      throw `stageId and participantId not match`
    }
    for (let index = 0; index < data.score.length; index++) {
      arrayParticipant.push({
        participantId: ObjectId(data.score[index].participantId.toString())
      })
      arrayParticipantId.push({
        _id: data.score[index].participantId
      })
      point.push(data.score[index].point)
    }

    const valueArr = arrayParticipantId.map(function (item) { return item._id });
    const isDuplicate = valueArr.some(function (item, idx) {
      return valueArr.indexOf(item) != idx
    });

    if (isDuplicate) {
      throw `participantId duplicate`
    }

    let findIdParticipantId = getParticipantData.participantId.filter(function (item) {
      for (let i = 0; i < arrayParticipantId.length; i++) {
        if (arrayParticipantId[i]._id.toString() === item.toString()) return false;
      }
      return true;
    })
    const dateTime = new Date().getTime()
    for (let index = 0; index < findIdParticipantId.length; index++) {
      arrayParticipant.push({
        participantId: ObjectId(findIdParticipantId[index].toString())
      })
      arrayParticipantId.push({
        _id: findIdParticipantId[index].toString()
      })
      point.push(0)
    }
    const check = await tournamentStageModel.findOne({
      _id: data.stageId,
      $and: arrayParticipant
    })
    if (!check) {
      throw `stageId and participantId not match`
    }
    const isWinParticipantId = arrayParticipantId[0]._id
    // if (isWinParticipantId) {
    //   await setbetWin({
    //     isBet: data.isBet,
    //     tournamentId: data.tournamentId,
    //     stageId: data.stageId,
    //     winParticipantId: isWinParticipantId,
    //   })
    // }
    await tournamentStageModel.findOneAndUpdate({
      _id: data.stageId,
    }, {
      isWinParticipantId: isWinParticipantId,
      point: point,
      participantId: arrayParticipantId,
      updatedAt: dateTime,
      isStart: true
    }, {
      returnOriginal: false
    })
    // await tournamentDetailModel.findOneAndUpdate({
    //   _id: data.tournamentId
    // }, {
    //   isEnd: true,
    //   updatedAt: dateTime
    // })
    return true
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const setLeaderBoard = async (data: ISetPointStage) => {
  try {
    const dateTime = new Date().getTime()
    for (let index = 0; index < data.score.length; index++) {
      const check = await TournamentScoreModel.findOne({
        tournamentId: data.tournamentId,
        participantId: data.score[index].participantId,
        round: data.round
      })
      if (check) {
        await TournamentScoreModel.findOneAndUpdate({
          participantId: data.score[index].participantId,
          tournamentId: data.tournamentId,
          round: data.round
        }, {
          sumPoint: data.score[index].point,
          round: data.round,
          updatedAt: dateTime
        })
      } else {
        const saveResutl = new TournamentScoreModel({
          sumPoint: data.score[index].point,
          countLose: 0,
          countWin: 0,
          countDraw: 0,
          participantId: data.score[index].participantId,
          tournamentId: data.tournamentId,
          round: data.round,
          createdAt: dateTime,
          updatedAt: dateTime
        })
        await saveResutl.save()
      }
    }

    return true
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const setbetWin = async (data: ISetBetWin) => {
  try {
    if (data.isBet) {
      if (process.env.BETTING_TOURNAMENT_V3_ADDRESS) {
        //contract close bet
        const closeResult = await setCloseBet({
          isBet: data.isBet,
          tournamentId: data.tournamentId,
          stageId: data.stageId,
          contractBetting: data.contractBetting
        })
        if (closeResult.isStart) {
          const setToWin: any = await setTournamentWinner(
            data.stageId.toString(),
            data.winParticipantId.toString(),
            data.contractBetting.toString()
          )
          if (setToWin) {
            if (setToWin.status !== true) {
              await validateBettingError(setToWin.message, data.contractBetting)
            }
          } else {
            throw `Smart contract ERROR!`
          }
        }

      }
      await tournamentStageModel.findOneAndUpdate({
        _id: data.stageId,
      }, {
        isStart: true
      })
      const dateTime = new Date().getTime()
      const dataResultWin: any = await TourBetChooseModel.updateMany({
        tournament: data.tournamentId,
        stage: data.stageId,
        participant: data.winParticipantId,
      }, {
        isWin: true,
        updateAt: dateTime,
      }, {
        returnOriginal: false
      })
      const dataResultLose: any = await TourBetChooseModel.updateMany({
        tournament: data.tournamentId,
        stage: data.stageId,
        participant: {
          $ne: data.winParticipantId,
        }
      }, {
        isWin: false,
        updateAt: dateTime,
      }, {
        returnOriginal: false
      })
      return {
        userWin: dataResultWin.n,
        userLose: dataResultLose.n,
      }
    } else {
      return false
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const setCloseBet = async (data: ICloseBet) => {
  try {
    if (data.isBet) {
      if (process.env.BETTING_TOURNAMENT_V3_ADDRESS) {

        const setToWin: any = await closeBettingTournament(data.stageId.toString(), data.contractBetting)
        if (setToWin) {
          if (setToWin.status !== true) {
            if (setToWin.message && setToWin.message.search("Tournament betting period closed") == -1) {
              await validateBettingError(setToWin.message, data.contractBetting)
            }
          }
        } else {
          throw `Smart contract ERROR!`
        }
      }
      //contract close bet

      await tournamentStageModel.findOneAndUpdate({
        _id: data.stageId,
      }, {
        isStart: true
      })
      return {
        isStart: true
      }
    } else {
      return {
        isStart: false
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const setFreeForAllForOpenApi = async (data: ISetPointStage, address: String, isBet: String) => {
  try {
    data.score.sort(function (a, b) {
      return b.point - a.point;
    })
    let arrayParticipant = []
    let arrayParticipantId = []
    let point = []
    const getParticipantData = await tournamentStageModel.findOne({
      _id: data.stageId,
      tournamentId: data.tournamentId,
    })
    if (!getParticipantData) {
      throw `stageId and participantId not match`
    }
    for (let index = 0; index < data.score.length; index++) {
      arrayParticipant.push({
        participantId: ObjectId(data.score[index].participantId.toString())
      })
      arrayParticipantId.push({
        _id: data.score[index].participantId
      })
      point.push(data.score[index].point)
    }

    const valueArr = arrayParticipantId.map(function (item) { return item._id });
    const isDuplicate = valueArr.some(function (item, idx) {
      return valueArr.indexOf(item) != idx
    });

    if (isDuplicate) {
      throw `participantId duplicate`
    }

    let findIdParticipantId = getParticipantData.participantId.filter(function (item) {
      for (let i = 0; i < arrayParticipantId.length; i++) {
        if (arrayParticipantId[i]._id.toString() === item.toString()) return false;
      }
      return true;
    })

    const dateTime = new Date().getTime()
    for (let index = 0; index < findIdParticipantId.length; index++) {
      arrayParticipant.push({
        participantId: ObjectId(findIdParticipantId[index].toString())
      })
      arrayParticipantId.push({
        _id: findIdParticipantId[index].toString()
      })
      point.push(0)
    }
    // const check = await tournamentStageModel.findOne({
    //   _id: data.stageId,
    //   $and: arrayParticipant
    // })
    // if (!check) {
    //   throw `stageId and participantId not match`
    // }
    const isWinParticipantId = arrayParticipantId[0]._id
    // if (isWinParticipantId) {
    //   await setbetWin({
    //     isBet: data.isBet,
    //     tournamentId: data.tournamentId,
    //     stageId: data.stageId,
    //     winParticipantId: isWinParticipantId,
    //   })
    // }
    await tournamentStageModel.findOneAndUpdate({
      _id: data.stageId,
    }, {
      isWinParticipantId: isWinParticipantId,
      point: point,
      participantId: arrayParticipantId,
      updatedAt: dateTime,
      isStart: true
    }, {
      returnOriginal: false
    })
    // await tournamentDetailModel.findOneAndUpdate({
    //   _id: data.tournamentId
    // }, {
    //   isEnd: true,
    //   updatedAt: dateTime
    // })
    return true
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}