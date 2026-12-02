import api from './api'

export const importJobDescription = async (jobDescription) => {
    const response = await api.post('/ai/job-import', { jobDescription })
    return response.data
}