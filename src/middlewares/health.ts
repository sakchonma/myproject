import express from 'express'

const router = express.Router()

router.get('/', (req, res) => {
  const healthCheck = {
    uptime: process.uptime(),
    message: 'OK',
    timestamp: Date.now()
  }

  try {
    res.send(healthCheck)
  } catch (e: any) {
    healthCheck.message = e;
    res.status(503).send()
  }
})

export default router