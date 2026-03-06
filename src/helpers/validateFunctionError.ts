export const validateVoting = async (requestString: String) => {
  try {
    switch (requestString) {
      case 'Returned error: execution reverted: [Voting.afterContestInited] Contest not initialized yet':
        throw 'The contest is not started yet'
      case 'Returned error: execution reverted: [Voting.beforeContestStarted] Contest already started':
        throw 'The contest is already started'
      case 'Returned error: execution reverted: [Voting.inContestPeriod] Not in contest period':
        throw `Can't vote, the contest is not in the period.`
      case 'Returned error: execution reverted: [Voting.afterContestEnded] Contest not ended yet':
        throw 'The contest is not ended yet'
      case 'Returned error: execution reverted: [Voting.contestEntryExist] Contest entry not exist for specifiy project id':
        throw 'The contest does not exist for this project'
      case 'Returned error: execution reverted: [Voting.userExist] User not registered':
        throw 'User not registered'
      case 'Returned error: execution reverted: [Voting.roleValid] Invalid user role':
        throw 'Invalid user role'
      case 'Returned error: execution reverted: [Voting.dateRangeValid] Start and end date should not be in the past':
        throw 'The start and end date should not be in the past'
      case 'Returned error: execution reverted: [Voting.dateRangeValid] Start date should be less than end date':
        throw 'The start date should be before the end date.'
      case 'Returned error: execution reverted: [Voting.addUser] User already exist':
        throw 'User already exists.'
      case 'Returned error: execution reverted: [Voting.verifyUser] User already verified':
        throw 'User already verified'
      case 'Returned error: execution reverted: [Voting.initContest] Contest id length invalid':
        throw 'Length of contest ID is invalid'
      case 'Returned error: execution reverted: [Voting.initContest] Contest already initialized':
        throw 'Contest already started.'
      case 'Returned error: execution reverted: [Voting.adjustContest] Cannot adjust contest with entry':
        throw 'Cannot edit the contest'
      case 'Returned error: execution reverted: [Voting.addContestEntry] Entry already exist for specifiy project id':
        throw 'The contest already exist in this project'
      case 'Returned error: execution reverted: [Voting.voteForContestEntry] Invalid scores array':
        throw `The voting points aren't meet the condition`
      case 'Returned error: execution reverted: [Voting.voteForContestEntry] User already voted':
        throw 'User already voted'
      case 'Returned error: execution reverted: [Voting.commentForContestEntry] Invalid message length':
        throw 'The characters must be greater than 25 and less than 200'
      case 'Returned error: execution reverted: [Voting.commentForContestEntry] User already commented':
        throw 'User already commented'
      case 'Returned error: execution reverted: [Voting.claimUserContestReward] User already claim contest reward':
        throw 'User already claimed contest rewards'
      case 'Returned error: execution reverted: [Voting.claimUserContestReward] No claimable contest reward':
        throw 'Cannot claim the rewards'
      case 'Returned error: execution reverted: [Voting.roleValid] invalid role':
        throw 'Invalid role'
      case 'Returned error: execution reverted: [Voting.levelValid] invalid level':
        throw 'Invalid level'
      case 'Returned error: execution reverted: [Voting.getScoreMultiplier] multiplier not inited':
        throw 'Missing the data for calculating the voting contest.'
      case 'Returned error: execution reverted: [Voting.getRewardMultiplier] multiplier not inited':
        throw 'Missing the data for calculating the voting reward.'
      default:
        throw requestString
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const validateStaking = async (requestString: String) => {
  try {
    switch (requestString) {
      case 'Returned error: execution reverted: [StakingLevel.withdrawaUpOnly] Withdraw amount exceed stake amount':
        throw 'Withdraw amount exceed stake amount'
      case 'Returned error: execution reverted: [StakingLevel.withdrawaUpOnly] In withdraw delay period':
        throw 'In withdraw delay period'
      case 'Returned error: execution reverted: [StakingLevel.claimReward] No claimable reward':
        throw 'No claimable reward'
      case 'Returned error: execution reverted: [StakingLevel.claimReward] Pool reward underflow':
        throw 'Total pool reward more than amount not claim'
      default:
        throw requestString
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const validatePackage = async (requestString: String) => {
  try {
    switch (requestString) {
      case 'Returned error: execution reverted: [Package.createPackage] Package id length invalid':
        throw 'Package id length invalid'
      case 'Returned error: execution reverted: [Package.CreatePackage] Package id exist':
        throw 'Package id exist'
      case 'Returned error: execution reverted: [Package.updatePackage] Package id not exist':
        throw 'Package id not exist'
      case 'Returned error: execution reverted: [Package.approvePackage] Package not exist':
        throw 'Package not exist'
      case 'Returned error: execution reverted: [Package.approvePackage] Insufficient user balance':
        throw 'Insufficient user balance'
      default:
        throw requestString
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const validateBetting = async (requestString: String) => {
  try {
    switch (requestString) {
      case 'Returned error: execution reverted: [Betting.tournamentCreated] Tournament not created yet':
        throw 'Tournament not created yet'
      case 'Returned error: execution reverted: [Betting.tournamentEntryExist] Tournament entry not exist':
        throw 'Tournament entry not exist'
      case 'Returned error: execution reverted: [Betting.beforeTournamentBettingEnded] Tournament betting period ended':
        throw 'Tournament betting period ended'
      case 'Returned error: execution reverted: [Betting.afterTournamentWinnerSetted] Tournament winner not been setted yet':
        throw 'Tournament winner not been setted yet'
      case 'Returned error: execution reverted: [Betting.createBettingTournament] Tournament already created':
        throw 'Tournament already created'
      case 'Returned error: execution reverted: [Betting.createBettingTournament] Invalid tournament endtime':
        throw 'Invalid tournament endtime'
      case 'Returned error: execution reverted: [Betting.createBettingTournament] Invalid entiryIds length':
        throw 'Invalid create betting tournament entiryIds length'
      case 'Returned error: execution reverted: [Betting.addBettingTournamentEntries] Invalid entiryIds length':
        throw 'Invalid add betting tournament entiryIds length'
      case 'Returned error: execution reverted: [Betting.addBettingTournamentEntry] Some team already exist in entry list':
        throw 'Some team already exist in entry list'
      case 'Returned error: execution reverted: [Betting.placeTournamentBet] Invalid bet amount':
        throw 'Invalid bet amount'
      case 'Returned error: execution reverted: [Betting.claimTournamentReward] User not have claimable reward for this tournament':
        throw 'User not have claimable reward for this tournament'
      case 'Returned error: execution reverted: [Betting.adminWithdraw] Admin cannot withdraw when there is bet on winner':
        throw 'Admin cannot withdraw when there is bet on winner'
      case 'Returned error: execution reverted: [Betting.adminWithdraw] Admin cannot withdraw more than once':
        throw 'Admin cannot withdraw more than once'
      case 'Returned error: execution reverted: [Betting.adminWithdraw] Tournament have no reward to be withdrawed':
        throw 'Tournament have no reward to be withdrawed'
      case 'Returned error: execution reverted: [Betting.setTournamentWinner] Tournament betting period not ended yet':
        throw 'Tournament betting period not ended yet'
      case 'Returned error: execution reverted: [Betting.setTournamentWinner] Tournament already have winner':
        throw 'Tournament already have winner'
      default:
        throw requestString
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const validateTournamentService = async (requestString: String) => {
  try {
    switch (requestString) {
      case 'Returned error: execution reverted: [TournamentService.onlyTournamentOwner] Only tournament owner can update rank':
        throw 'Only tournament owner can update rank'
      case 'Returned error: execution reverted: [TournamentService.afterTournamentCreate] Tournament not yet created':
        throw 'Tournament not yet created'
      case 'Returned error: execution reverted: [TournamentService.afterTournamentRankUpdate] Tournament rank not yet updated':
        throw 'Tournament rank not yet updated'
      case 'Returned error: execution reverted: [TournamentService.beforeTournamentRankVerify] Tournament rank verified':
        throw 'Tournament rank verified'
      case 'Returned error: execution reverted: [TournamentService.createTournament] Invalid tournament rank reward':
        throw 'Invalid tournament rank reward'
      case 'Returned error: execution reverted: [TournamentService.createTournament] Tournament created':
        throw 'Tournament created'
      case 'Returned error: execution reverted: [TournamentService.createTournament] Insufficient user balance':
        throw 'Insufficient user balance'
      case 'Returned error: execution reverted: [TournamentService.updateTournamentRank] Invalid tournament rank winners length':
        throw 'Invalid tournament rank winners length'
      case 'Returned error: execution reverted: [TournamentService.updateTournamentRank] Invalid tournament rank winners members':
        throw 'Invalid tournament rank winners members'
      case 'Returned error: execution reverted: [TournamentService.beforeTournamentRankUpdate] Tournament rank already updated':
        throw 'Tournament rank already updated'
      default:
        throw requestString
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const validateTournamentServiceV2 = async (requestString: String) => {
  try {
    switch (requestString) {
      case 'Returned error: execution reverted: [TournamentServiceV2.onlyTournamentOwner] Only tournament owner can update rank':
        throw 'Only tournament owner can update rank'
      case 'Returned error: execution reverted: [TournamentServiceV2.afterTournamentCreate] Tournament not yet created':
        throw 'Tournament not yet created'
      case 'Returned error: execution reverted: [TournamentServiceV2.beforeTournamentRankUpdate] Tournament rank already updated':
        throw 'Tournament rank already updated'
      case 'Returned error: execution reverted: [TournamentServiceV2.createTournament] Invalid tournament rank reward':
        throw 'Invalid tournament rank reward'
      case 'Returned error: execution reverted: [TournamentServiceV2.createTournament] Tournament created':
        throw 'Tournament created'
      case 'Returned error: execution reverted: [TournamentServiceV2.createTournament] Insufficient tournament fees':
        throw 'Insufficient tournament fees'
      case 'Returned error: execution reverted: [TournamentServiceV2.createTournament] Insufficient rank reward allowance':
        throw 'Insufficient rank reward allowance'
      case 'Returned error: execution reverted: [TournamentServiceV2.updateTournamentRank] Invalid tournament rank winners length':
        throw 'Invalid tournament rank winners length'
      case 'Returned error: execution reverted: [TournamentServiceV2.updateTournamentRank] Invalid tournament rank winners members':
        throw 'Invalid tournament rank winners members'
      default:
        throw requestString
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const validateTournamentError = async (requestString: String, contractTournament: string) => {
  try {
    switch (contractTournament) {
      case "TournamentService":
        await validateTournamentService(requestString)
        break;
      case "TournamentServiceV2":
        await validateTournamentServiceV2(requestString)
        break;
      default:
        await validateTournamentService(requestString)
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const validateICOPayment = async (requestString: String) => {
  try {
    switch (requestString) {
      case 'Returned error: execution reverted: [ICOPayment.approveICO] Insufficient user balance':
        throw 'The balance in your wallet is not enough.'
      case 'Returned error: execution reverted: [ICOPayment.approveICO] Invalid chain id':
        throw 'Invalid chain id'
      case 'Returned error: execution reverted: [ICOPayment.approveICO] Invalid initial token arguments':
        throw 'Invalid initial token arguments'
      case 'Returned error: execution reverted: [ICOPayment.approveICO] Invalid date range':
        throw 'Invalid date range'
      case 'Returned error: execution reverted: [ICOPayment.approveICO] Invalid paid interval length':
        throw 'Invalid paid interval length'
      case 'Returned error: execution reverted: [ICOPayment.approveICO] Invalid paid interval and paid':
        throw 'Invalid paid interval and paid'
      case 'Returned error: execution reverted: [ICOPayment.approveICO] Invalid total paid portions':
        throw 'Invalid total paid portions'
      default:
        throw requestString
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const validateICO = async (requestString: String) => {
  try {
    switch (requestString) {
      case 'Returned error: execution reverted: [ICO.withdraw] Cannot withdraw if user balance is 0':
        throw 'User balance is zero, and cannot be withdrawn.'
      case 'Returned error: execution reverted: [ICO.buyToken] Not in buying period':
        throw 'Not in buying period.'
      case 'Returned error: execution reverted: [ICO.buyToken] Not enought allowance':
        throw 'Not enough allowance.'
      case `Returned error: execution reverted: [ICO.buyToken] Exceed user's buying limit`:
        throw 'Exceed user is buying limit.'
      case 'Returned error: execution reverted: [ICO.buyToken] Exceed total buying limit':
        throw 'Exceed total buying limit.'
      case 'Returned error: execution reverted: [ICO.withdrawToken] Not in withdrawing period':
        throw 'Not in the withdrawal period.'
      case 'Returned error: execution reverted: [ICO.withdrawToken] Cannot withdraw token if token balance is 0':
        throw 'User token balance is zero, and cannot be withdrawn.'
      case 'Returned error: execution reverted: [ICO.withdrawStableCoin] Cannot withdraw stable coin if token balance more than 0':
        throw 'Cannot withdraw stable coin if token balance more than zero'
      case 'Returned error: execution reverted: [ICO.withdrawStableCoin] Cannot withdraw stable coin before first interval':
        throw 'Cannot withdraw stable coin before first interval.'
      case 'Returned error: execution reverted: [ICO.swapTokenWithStableCoin] Cannot swap token after first interval':
        throw 'Cannot withdraw stable coin before first interval.'
      case 'Returned error: execution reverted: [ICO.swapTokenWithStableCoin] Cannot swap token before endDate':
        throw 'Cannot swap token before endDate.'
      default:
        throw requestString
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const validateBettingV2 = async (requestString: String) => {
  try {
    switch (requestString) {
      case 'Returned error: execution reverted: [BettingV2.tournamentCreated] Tournament not created yet':
        throw 'Tournament not created yet'
      case 'Returned error: execution reverted: [BettingV2.tournamentEntryExist] Tournament entry not exist':
        throw 'Tournament entry not exist'
      case 'Returned error: execution reverted: [BettingV2.beforeTournamentBettingClosed] Tournament betting period closed':
        throw 'Tournament betting period ended'
      case 'Returned error: execution reverted: [BettingV2.afterTournamentBettingClosedd] Tournament betting period not yet closed':
        throw 'The tournament betting period has not yet ended'
      case 'Returned error: execution reverted: [BettingV2.afterTournamentWinnerUpdated] Tournament winner not been updated yet':
        throw 'The tournament winner has not been updated yet'
      case 'Returned error: execution reverted: [BettingV2.createBettingTournament] Tournament already created':
        throw 'The tournament already created'
      case 'Returned error: execution reverted: [BettingV2.createBettingTournament] Invalid entiryIds length':
        throw 'Invalid create betting tournament entity Ids length'
      case 'Returned error: execution reverted: [BettingV2.addBettingTournamentEntries] Invalid entiryIds length':
        throw 'Invalid add betting tournament entity Ids length'
      case 'Returned error: execution reverted: [BettingV2.addBettingTournamentEntry] Some team already exist in entry list':
        throw 'Some teams already exist on the entry list'
      case 'Returned error: execution reverted: [BettingV2.placeTournamentBet] Invalid boost amount':
        throw 'Invalid boost amount'
      case 'Returned error: execution reverted: [BettingV2.placeTournamentBet] Invalid bet amount':
        throw 'Invalid bet amount'
      case 'Returned error: execution reverted: [BettingV2.claimTournamentReward] User not have claimable reward for this tournament':
        throw 'The user does not have the claimable reward for this tournament'
      case 'Returned error: execution reverted: [BettingV2.tournamentFeesWithdraw] Only tournament owner can withdraw fees':
        throw 'Only tournament owner can withdraw fees'
      case 'Returned error: execution reverted: [BettingV2.tournamentFeesWithdraw] Tournament owner not have withdrawable fees for this tournament':
        throw 'Tournament owner do not have withdrawal fees for this tournament'
      case 'Returned error: execution reverted: [BettingV2.adminRewardWithdraw] Admin cannot withdraw when there is bet on winner':
        throw 'Admin cannot withdraw when there is a bet on winner'
      case 'Returned error: execution reverted: [BettingV2.adminRewardWithdraw] Admin cannot withdraw more than once':
        throw 'Admin can withdraw no more than one time.'
      case 'Returned error: execution reverted: [BettingV2.adminRewardWithdraw] Tournament have no reward to be withdrawed':
        throw 'Tournaments have no reward for being withdrawn'
      case 'Returned error: execution reverted: [BettingV2.adminServiceFeeWithdraw] Contract have no service fees to be withdrawed':
        throw 'Contracts have no service fees to be withdrawn'
      case 'Returned error: execution reverted: [BettingV2.setTournamentWinner] Tournament already have winner':
        throw 'The tournament already has winner'
      case 'Returned error: execution reverted: [BettingV2.setTournamentFeesPercentage] Invalid tournament fees percentage':
        throw 'Invalid tournament fees percentage'
      case 'Returned error: execution reverted: [BettingV2.setServiceFeesPercentage] Invalid service fees percentage':
        throw 'Invalid service fees percentage'
      default:
        throw requestString
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const validateBettingV3 = async (requestString: String) => {
  try {
    switch (requestString) {
      case 'Returned error: execution reverted: [BettingV3.tournamentCreated] Tournament not created yet':
        throw 'Tournament not created yet'
      case 'Returned error: execution reverted: [BettingV3.tournamentEntryExist] Tournament entry not exist':
        throw 'Tournament entry not exist'
      case 'Returned error: execution reverted: [BettingV3.beforeTournamentBettingClosed] Tournament betting period closed':
        throw 'Tournament betting period closed'
      case 'Returned error: execution reverted: [BettingV3.afterTournamentWinnerUpdated] Tournament winner not been updated yet':
        throw 'Tournament winner not been updated yet'
      case 'Returned error: execution reverted: [BettingV3.createBettingTournament] Tournament already created':
        throw 'Tournament already created'
      case 'Returned error: execution reverted: [BettingV3.createBettingTournament] Invalid entiryIds length':
        throw 'Invalid entiryIds length'
      case 'Returned error: execution reverted: [BettingV3.addBettingTournamentEntries] Invalid entiryIds length':
        throw 'Invalid entiryIds length'
      case 'Returned error: execution reverted: [BettingV3.addBettingTournamentEntry] Some team already exist in entry list':
        throw 'Some team already exist in entry list'
      case 'Returned error: execution reverted: [BettingV3.placeTournamentBet] Invalid boost amount':
        throw 'Invalid boost amount'
      case 'Returned error: execution reverted: [BettingV3.placeTournamentBet] Invalid bet amount':
        throw 'Invalid bet amount'
      case 'Returned error: execution reverted: [BettingV3.claimTournamentReward] User not have claimable reward for this tournament':
        throw 'User not have claimable reward for this tournament'
      case 'Returned error: execution reverted: [BettingV3.tournamentFeesWithdraw] Only tournament owner can withdraw fees':
        throw 'Only tournament owner can withdraw fees'
      case 'Returned error: execution reverted: [BettingV3.tournamentFeesWithdraw] Tournament owner not have withdrawable fees for this tournament':
        throw 'Tournament owner not have withdrawable fees for this tournament'
      case 'Returned error: execution reverted: [BettingV3.adminRewardWithdraw] Admin cannot withdraw when there is bet on winner':
        throw 'Admin cannot withdraw when there is bet on winner'
      case 'Returned error: execution reverted: [BettingV3.adminRewardWithdraw] Admin cannot withdraw more than once':
        throw 'Admin cannot withdraw more than once'
      case 'Returned error: execution reverted: [BettingV3.adminRewardWithdraw] Tournament have no reward to be withdrawed':
        throw 'Tournament have no reward to be withdrawed'
      case 'Returned error: execution reverted: [BettingV3.adminServiceFeeWithdraw] Contract have no service fees to be withdrawed':
        throw 'Contract have no service fees to be withdrawed'
      case 'Returned error: execution reverted: [BettingV3.setTournamentWinner] Tournament already have winner':
        throw 'Tournament already have winner'
      case 'Returned error: execution reverted: [BettingV3.setTournamentFeesPercentage] Invalid tournament fees percentage':
        throw 'Invalid tournament fees percentage'
      case 'Returned error: execution reverted: [BettingV3.setServiceFeesPercentage] Invalid service fees percentage':
        throw 'Invalid service fees percentage'
      case 'Returned error: execution reverted: [BettingV3.batchClaimTournamentReward] Invalid tournamentId array':
        throw 'Invalid tournamentId array'
      case 'Returned error: execution reverted: [BettingV3.batchTournamentFeesWithdraw] Invalid tournamentId array':
        throw 'Invalid tournamentId array'
      default:
        throw requestString
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const validateBettingError = async (requestString: String, contractBetting) => {
  try {
    switch (contractBetting) {
      case "BettingV2":
        await validateBettingV2(requestString)
        break;
      case "BettingV3":
        await validateBettingV3(requestString)
        break;
      default:
        await validateBettingV2(requestString)
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const validateGacha = async (requestString: String) => {
  try {
    switch (requestString) {
      case 'Returned error: execution reverted: [GachaponService.onlyGachaOwner] Only gacha owner':
        throw 'Only gacha owner'
      case 'Returned error: execution reverted: [GachaponService.notEmptyItems] Items array should not be empty':
        throw 'Items array should not be empty'
      case 'Returned error: execution reverted: InvalidItems(i, "Item array should not be empty")':
        throw 'Item array should not be empty'
      case 'Returned error: execution reverted: InvalidItem(i, j, "Invalid item address")':
        throw 'Invalid item address'
      case 'Returned error: execution reverted: InvalidItem(i, j, "Invalid NFT type")':
        throw 'Invalid NFT type'
      case 'Returned error: execution reverted: InvalidItem(i, j, "Invalid NFT type for item address")':
        throw 'Invalid NFT type for item address'
      case 'Returned error: execution reverted: InvalidItem(i, j, "Invalid owner")':
        throw 'Invalid owner'
      case 'Returned error: execution reverted: InvalidItem(i, j, "Invalid item amount owned")':
        throw 'Invalid item amount owned'
      case 'Returned error: execution reverted: [GachaponService.buyGachapon] Gachapon sold out':
        throw 'Gachapon sold out'
      case 'Returned error: execution reverted: [GachaponService.buyGachapon] Insufficient balance':
        throw 'Insufficient balance'
      case 'Returned error: execution reverted: [GachaponService.removeGachaponItems] Gachapon is empty':
        throw 'Gachapon is empty'
      case 'Returned error: execution reverted: [GachaponService.removeGachaponItems] Gacha index exceed gachapon current size':
        throw 'Gacha index exceed gachapon current size'
      case 'Returned error: execution reverted: [GachaponService.removeGachaponItems] Items id from gacha index not matched':
        throw 'Items id from gacha index not matched'
      case 'Returned error: execution reverted: [GachaponService.claimGachaponItems] Not claimable user':
        throw 'Not claimable user'
      case 'Returned error: execution reverted: [GachaponService.claimGachaponItems] Request id pending':
        throw 'Request id pending'
      case 'Returned error: execution reverted: [GachaponService.transferItems] Items already transfered':
        throw 'Items already transfered'
      case 'Returned error: execution reverted: [GachaponService.transferItems] Items receiver invalid':
        throw 'Items receiver invalid'
      case 'Returned error: execution reverted: [GachaponService.adminFeesWithdraw] Fees is zero':
        throw 'Fees is zero'
      default:
        throw requestString
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const validateBlog = async (requestString: String) => {
  try {
    switch (requestString) {
      case 'Returned error: execution reverted: [Blogging.blogCreated] Blog not created yet':
        throw 'Blog not created yet'
      case 'Returned error: execution reverted: [Blogging.approveBlogCreate] Blog already created':
        throw 'Blog already created'
      case 'Returned error: execution reverted: [Blogging.donateToBlogOwner] Insufficient donation allowance':
        throw 'Insufficient donation allowance'
      case 'Returned error: execution reverted: [Blogging.claimBlogEventReward] Blog event reward already claimed':
        throw 'Blog event reward already claimed'
      case 'Returned error: execution reverted: [Blogging.claimBlogEventReward] Insufficient event reward balance':
        throw 'Insufficient event reward balance'
      case 'Returned error: execution reverted: [Blogging.claimUserEventReward] User event reward already claimed':
        throw 'User event reward already claimed'
      case 'Returned error: execution reverted: [Blogging.claimUserEventReward] Insufficient event reward balance':
        throw 'Insufficient event reward balance'
      case 'Returned error: execution reverted: [Blogging.claimBlogDonation] Insufficient blog donation':
        throw 'Insufficient blog donation'
      default:
        throw requestString
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const validateMarketplace = async (requestString: String) => {
  try {
    switch (requestString) {
      case 'Returned error: execution reverted: [Marketplace.onlySeller] Only offer Seller':
        throw 'Only offer Seller'
      case 'Returned error: execution reverted: [Marketplace.tokenSupported] Token address not supported':
        throw 'Token address not supported'
      case 'Returned error: execution reverted: [Marketplace.activeOffer] Offer not active':
        throw 'Offer not active'
      case 'Returned error: execution reverted: InvalidItem(i, "Invalid item address")':
        throw 'Invalid item address'
      case 'Returned error: execution reverted: InvalidItem(i, "Invalid item approval")':
        throw 'Invalid item approval'
      case 'Returned error: execution reverted: InvalidItem(i, "Invalid NFT type")':
        throw 'Invalid NFT type'
      case 'Returned error: execution reverted: InvalidItem(i, "Invalid item amount for NFT type")':
        throw 'Invalid item amount for NFT type'
      case 'Returned error: execution reverted: InvalidItem(i, "Invalid owner")':
        throw 'Invalid owner'
      case 'Returned error: execution reverted: InvalidItem(i, "Invalid item amount owned")':
        throw 'Invalid item amount owned'
      case 'Returned error: execution reverted: [Marketplace.setOfferTokenAddressAndPrice] Invalid offer price':
        throw 'Invalid offer price'
      case 'Returned error: execution reverted: [Marketplace.setTokenInfo] Cannot set fees exceed 100 percent':
        throw 'Cannot set fees exceed 100 percent'
      case 'Returned error: execution reverted: [Marketplace.createOffer] Invalid item list length':
        throw 'Invalid item list length'
      case 'Returned error: execution reverted: [Marketplace.createOffer] Invalid offer price':
        throw 'Invalid offer price'
      case 'Returned error: execution reverted: [Marketplace.acceptOffer] Insufficient token allowance':
        throw 'Insufficient token allowance'
      case 'Returned error: execution reverted: [Marketplace.adminFeesWithdraw] Insufficient fees to withdraw':
        throw 'Insufficient fees to withdraw'
      default:
        throw requestString
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const validateStakingFactory = async (requestString: String) => {
  try {
    switch (requestString) {
      case 'Returned error: execution reverted: [StakingFactory.onlyStakingContrct] Only staking contract':
        throw 'Only staking contract'
      default:
        throw requestString
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const validateStakingPayment = async (requestString: String) => {
  try {
    switch (requestString) {
      case 'Returned error: execution reverted: [StakingPayment.approveStaking] Invalid staking owner address':
        throw 'Invalid staking owner address'
      case 'Returned error: execution reverted: [StakingPayment.approveStaking] Invalid chain id':
        throw 'Invalid chain id'
      case 'Returned error: execution reverted: [StakingPayment.approveStaking] Invalid token address':
        throw 'Invalid token address'
      case 'Returned error: execution reverted: [StakingPayment.approveStaking] Invalid date range':
        throw 'Invalid date range'
      case 'Returned error: execution reverted: [StakingPayment.approveStaking] Invalid user stake limit':
        throw 'Invalid user stake limit'
      case 'Returned error: execution reverted: [StakingPayment.approveStaking] Invalid pool stake limit':
        throw 'Invalid pool stake limit'
      case 'Returned error: execution reverted: [StakingPayment.approveStaking] Invalid reward percentage':
        throw 'Invalid reward percentage'
      case 'Returned error: execution reverted: [StakingPayment.adminFeesWithdraw] Insufficient fees to withdraw':
        throw 'Insufficient fees to withdraw'
      default:
        throw requestString
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
export const validateErrorMsg = async (revertedMessage: String) => {
  try {
    const regex = new RegExp(/(^Returned error: execution reverted: \[.*] )/g)
    const message = revertedMessage.replace(regex, "")
    return message
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}