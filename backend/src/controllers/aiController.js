const User = require('../models/User')
const { isConfigured, generateJson, buildSystemInstruction, sendAiError, wrapUntrusted } = require('../services/aiService')
const { getUsageToday } = require('../middleware/aiGuards')
const jobImportSchema = require('../schemas/jobImportSchema')

const getAiStatus = async (req, res) => {
    try {
        const user = await User.findById(req.user).select('preferences.aiEnabled')
        const usage = await getUsageToday(req.user)

        return res.status(200).json({ configured: isConfigured(), enabled: Boolean(user?.preferences?.aiEnabled), usedToday: usage.used, dailyLimit: usage.limit })
    }
    catch (error) {
        console.error('AI status error:', error)
        return res.status(500).json({ message: 'Failed to load AI status.' })
    }
}

const testAi = async (req, res) => {
    try {
        const systemInstruction = await buildSystemInstruction('AI_TEST')
        const result = await generateJson({ systemInstruction, userText: 'Check whether the AI integration is working.', maxOutputTokens: 256 })

        if (typeof result?.greeting !== 'string') {
            return res.status(502).json({ message: 'The AI service returned an unusable answer. Please try again.', code: 'bad_output' })
        }

        return res.status(200).json({ ok: true, greeting: result.greeting.slice(0, 300) })
    }
    catch (error) {
        return sendAiError(res, error)
    }
}

const normalizeJobImport = (result, originalJobDescription) => {
    if (!result || typeof result !== 'object' || Array.isArray(result)) {
        return null
    }

    const stringFields = ['company', 'jobTitle', 'jobUrl', 'location', 'employmentType', 'workplaceType', 'salary', 'experience']
    const arrayFields = ['requiredSkills', 'preferredSkills', 'responsibilities', 'qualifications', 'benefits']
    const normalized = {}

    for (const field of stringFields) {
        const value = result[field]

        if (value !== null && typeof value !== 'string') {
            return null
        }
        normalized[field] = typeof value === 'string' ? value.trim() || null : null
    }

    for (const field of arrayFields) {
        const value = result[field]

        if (!Array.isArray(value) || !value.every(item => typeof item === 'string')) {
            return null
        }
        normalized[field] = value.map(item => item.trim()).filter(Boolean)
    }

    normalized.jobDescription = originalJobDescription
    return normalized
}

const importJob = async (req, res) => {
    try {
        const { jobDescription } = req.body || {}
        if (typeof jobDescription !== 'string' || !jobDescription.trim()) {
            return res.status(400).json({ message: 'Please provide a job description.', code: 'invalid_job_description' })
        }

        const cleanedJobDescription = jobDescription.trim()
        if (cleanedJobDescription.length > 10000) {
            return res.status(400).json({ message: 'Job description cannot exceed 10,000 characters.', code: 'job_description_too_long' })
        }

        const systemInstruction = await buildSystemInstruction('JOB_IMPORT')
        const result = await generateJson({ systemInstruction, userText: wrapUntrusted(cleanedJobDescription, 10000), responseSchema: jobImportSchema, maxOutputTokens: 2048, temperature: 0.1 })

        const extractedJob = normalizeJobImport(result, cleanedJobDescription)
        if (!extractedJob) {
            return res.status(502).json({ message: 'The AI service returned incomplete or invalid job information. Please try again.', code: 'bad_output' })
        }
        return res.status(200).json({ message: 'Job information extracted successfully.', extractedJob })
    }
    catch (error) {
        return sendAiError(res, error)
    }
}

module.exports = { getAiStatus, testAi, importJob }