const express = require('express')
const protect = require('../middleware/authMiddleware')
const { requireAiConsent, aiLimits } = require('../middleware/aiGuards')
const { getAiStatus, testAi, importJob } = require('../controllers/aiController')

const router = express.Router()

router.get('/status', protect, getAiStatus)
router.post('/test', protect, requireAiConsent, aiLimits, testAi)
router.post('/job-import', protect, requireAiConsent, aiLimits, importJob)

module.exports = router