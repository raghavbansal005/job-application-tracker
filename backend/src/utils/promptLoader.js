const fs = require('fs/promises')
const path = require('path')

const PROMPT_DIRECTORY = path.join(__dirname, '..', 'prompts')
const ALLOWED_PROMPTS = Object.freeze({ AI_SAFETY: 'ai-safety.txt', AI_TEST: "ai-test.txt", JOB_IMPORT: "job-import.txt" })

const loadPrompt = async (promptName) => {
    const fileName = ALLOWED_PROMPTS[promptName];
    if (!fileName) {
        throw new Error(`Unknown AI prompt: ${promptName}`);
    }

    const filePath = path.join(PROMPT_DIRECTORY, fileName);
    try {
        const content = await fs.readFile(filePath, "utf-8");
        if (!content.trim()) {
            throw new Error(`AI prompt file is empty: ${fileName}`);
        }
        return content.trim();
    }
    catch (error) {
        console.error(`Failed to load AI prompt "${promptName}":`, error.message);
        throw new Error(`Unable to load required AI prompt: ${promptName}`);
    }
}

const loadCombinedPrompt = async (promptName) => {
    const [safetyPrompt, taskPrompt] = await Promise.all([loadPrompt('AI_SAFETY'), loadPrompt(promptName)])
    return `${safetyPrompt}\n\n${taskPrompt}`
}

module.exports = { loadPrompt, loadCombinedPrompt }