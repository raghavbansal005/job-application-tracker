const jobImportSchema = {
    type: 'OBJECT',
    properties: {
        company: { type: 'STRING', nullable: true },
        jobTitle: { type: 'STRING', nullable: true },
        jobUrl: { type: 'STRING', nullable: true },
        location: { type: 'STRING', nullable: true },
        employmentType: { type: 'STRING', nullable: true, enum: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'] },
        workplaceType: { type: 'STRING', nullable: true, enum: ['Remote', 'Hybrid', 'On-site'] },
        salary: { type: 'STRING', nullable: true },
        experience: { type: 'STRING', nullable: true },
        requiredSkills: { type: 'ARRAY', items: { type: 'STRING' } },
        preferredSkills: { type: 'ARRAY', items: { type: 'STRING' } },
        responsibilities: { type: 'ARRAY', items: { type: 'STRING' } },
        qualifications: { type: 'ARRAY', items: { type: 'STRING' } },
        benefits: { type: 'ARRAY', items: { type: 'STRING' } },
        jobDescription: { type: 'STRING' }
    },
    required: ['company', 'jobTitle', 'jobUrl', 'location', 'employmentType', 'workplaceType', 'salary', 'experience', 'requiredSkills', 'preferredSkills', 'responsibilities', 'qualifications', 'benefits', 'jobDescription']
}

module.exports = jobImportSchema