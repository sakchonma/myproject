import {
	redisClient,
	promisify
} from "../helpers/redisClient"
import {
	loggerInfoServiceNoDiscord
} from "../middlewares/log"
import {
	poolStakeTotal,
} from "../helpers/contract/staking"

const getPoolStakeTotal = async (stakedId: string, profile: string, stakingAddress: string) => {
	const getAsync = promisify(redisClient.get).bind(redisClient),
		redisPoolStakeTotal = await getAsync('stakedowner_staked_' + stakedId + '_' + profile)
	let result = null
	if (redisPoolStakeTotal === null) {
		const response = await poolStakeTotal(stakingAddress)
		if (response) {
			const setAsync = promisify(redisClient.setex).bind(redisClient)
			await setAsync('stakedowner_staked_' + stakedId + '_' + profile, 120, JSON.stringify(response))
			loggerInfoServiceNoDiscord(
				'SET ' + 'stakedowner_staked_' + stakedId + '_' + profile + ' success',
				'RADIS'
			)
			result = response
		} else {
			result = 0
		}
	} else {
		result = JSON.parse(redisPoolStakeTotal)
	}
	return result
}

export {
	getPoolStakeTotal
}