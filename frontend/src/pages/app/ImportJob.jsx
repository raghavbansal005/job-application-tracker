
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowLeft, LoaderCircle, Sparkles, Save } from "lucide-react"

import PageHeader from "@/components/layout/PageHeader"
import PageContainer from "@/components/layout/PageContainer"
import FormField from "@/components/common/FormField"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

import { importJobDescription } from "@/services/aiService"
import { createApplication } from "@/services/applicationService"

const MAX_DESCRIPTION_LENGTH = 10000

const emptyJob = { company: "", jobTitle: "", jobUrl: "", location: "", employmentType: "", workplaceType: "", salary: "", experience: "", requiredSkills: [], preferredSkills: [], responsibilities: [], qualifications: [], benefits: [], jobDescription: "" }

const arrayFields = [
    { name: "requiredSkills", label: "Required Skills" },
    { name: "preferredSkills", label: "Preferred Skills" },
    { name: "responsibilities", label: "Responsibilities" },
    { name: "qualifications", label: "Qualifications" },
    { name: "benefits", label: "Benefits" }
]

function ImportJob() {
    const navigate = useNavigate()

    const [jobDescription, setJobDescription] = useState("")
    const [extractedJob, setExtractedJob] = useState(null)
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState("")
    const [saveError, setSaveError] = useState("")

    const handleExtract = async () => {
        const cleanedDescription = jobDescription.trim()
        if (!cleanedDescription) {
            setError("Please paste a job description first.")
            return
        }

        if (cleanedDescription.length > MAX_DESCRIPTION_LENGTH) {
            setError("Job description cannot exceed 10,000 characters.")
            return
        }

        try {
            setLoading(true)
            setError("")
            setExtractedJob(null)

            const data = await importJobDescription(cleanedDescription)
            if (!data?.extractedJob) {
                throw new Error("The AI service returned an invalid response.")
            }

            const extracted = data.extractedJob
            setExtractedJob({ ...emptyJob, ...extracted, requiredSkills: extracted.requiredSkills || [], preferredSkills: extracted.preferredSkills || [], responsibilities: extracted.responsibilities || [], qualifications: extracted.qualifications || [], benefits: extracted.benefits || [], jobDescription: cleanedDescription })
        }
        catch (error) {
            console.error("Job extraction failed:", error)
            setError(error.response?.data?.message || error.message || "Failed to extract job information. Please try again.")
        }
        finally {
            setLoading(false)
        }
    }

    const handleFieldChange = (event) => {
        const { name, value } = event.target
        setExtractedJob((previous) => ({ ...previous, [name]: value }))
    }

    const handleArrayChange = (event) => {
        const { name, value } = event.target
        setExtractedJob((previous) => ({ ...previous, [name]: value.split("\n").map((item) => item.trim()).filter(Boolean) }))
    }

    const handleSave = async () => {
        if (!extractedJob.company.trim() || !extractedJob.jobTitle.trim()) {
            setSaveError("Company and job title are required.")
            return
        }

        try {
            setSaving(true)
            setSaveError("")

            const applicationData = { company: extractedJob.company.trim(), jobTitle: extractedJob.jobTitle.trim(), jobUrl: extractedJob.jobUrl?.trim() || "", location: extractedJob.location?.trim() || "", employmentType: extractedJob.employmentType?.trim() || "Full-time", workplaceType: extractedJob.workplaceType?.trim() || null, salary: extractedJob.salary?.trim() || "", experience: extractedJob.experience?.trim() || "", requiredSkills: extractedJob.requiredSkills || [], preferredSkills: extractedJob.preferredSkills || [], responsibilities: extractedJob.responsibilities || [], qualifications: extractedJob.qualifications || [], benefits: extractedJob.benefits || [], status: "Wishlist", jobDescription: extractedJob.jobDescription || "" }
            await createApplication(applicationData)
            navigate("/applications")
        } catch (error) {
            console.error("Failed to create application:", error)
            setSaveError(error.response?.data?.message || "Failed to create application. Please try again.")
        }
        finally {
            setSaving(false)
        }
    }

    return (
        <PageContainer>
            <div className="space-y-8">
                <div className="space-y-4">
                    <Button variant="ghost" className="-ml-2" onClick={() => navigate("/applications")}>
                        <ArrowLeft className="mr-2 h-4 w-4" />Back to Applications
                    </Button>

                    <PageHeader title="Import Job with AI" description="Paste a job description and let AI extract the important information for you." />
                </div>

                <div className="mx-auto max-w-4xl">
                    <div className="space-y-5 rounded-xl border border-border/60 bg-card p-5 shadow-sm sm:p-6">
                        <div className="space-y-2">
                            <h2 className="text-lg font-semibold text-foreground">Job Description</h2>
                            <p className="text-sm text-muted-foreground">Paste the complete job description below. AI will identify the company, role, skills, responsibilities and more.</p>
                        </div>

                        <div className="space-y-2">
                            <textarea value={jobDescription} placeholder="Paste the job description here..." rows={12} maxLength={MAX_DESCRIPTION_LENGTH} disabled={loading} className="w-full resize-y rounded-lg border border-input bg-background p-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-60"
                                onChange={(event) => {
                                    setJobDescription(event.target.value)
                                    setError("")
                                }}
                            />

                            <div className="flex justify-end">
                                <p className="text-xs text-muted-foreground">{jobDescription.length.toLocaleString()} / 10,000 characters</p>
                            </div>
                        </div>

                        {error && (
                            <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                                {error}
                            </div>
                        )}

                        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                            <Button type="button" variant="outline" onClick={() => navigate("/applications")} disabled={loading}>
                                <ArrowLeft className="mr-2 h-4 w-4" />Back to Applications
                            </Button>

                            <Button type="button" onClick={handleExtract} disabled={loading || !jobDescription.trim()}>
                                {loading ? (
                                    <>
                                        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />Extracting...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="mr-2 h-4 w-4" />Extract with AI
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <Dialog open={Boolean(extractedJob)} onOpenChange={(open) => {
                if (!open && !saving) {
                    setExtractedJob(null)
                    setSaveError("")
                }
            }}>
                <DialogContent className="flex h-[90vh] w-[calc(100%-2rem)] max-w-none flex-col gap-0 overflow-hidden p-0 sm:max-w-4xl">
                    <DialogHeader className="shrink-0 border-b border-border/60 px-6 py-5 text-left">
                        <DialogTitle className="flex items-center gap-2 text-lg">
                            <Sparkles className="h-5 w-5 text-primary" />Review Extracted Job Details
                        </DialogTitle>

                        <DialogDescription>
                            Review and edit the information extracted by AI. Nothing will be saved until you confirm.
                        </DialogDescription>
                    </DialogHeader>

                    {extractedJob && (
                        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-5">
                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold text-foreground">Basic Information</h3>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <FormField id="company" label="Company" required>
                                        <input id="company" name="company" value={extractedJob.company} onChange={handleFieldChange}
                                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" />
                                    </FormField>

                                    <FormField id="jobTitle" label="Job Title" required>
                                        <input id="jobTitle" name="jobTitle" value={extractedJob.jobTitle} onChange={handleFieldChange}
                                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" />
                                    </FormField>

                                    <FormField id="jobUrl" label="Job URL">
                                        <input id="jobUrl" name="jobUrl" type="url" value={extractedJob.jobUrl || ""} onChange={handleFieldChange} placeholder="https://example.com/job"
                                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" />
                                    </FormField>

                                    <FormField id="location" label="Location">
                                        <input id="location" name="location" value={extractedJob.location || ""} onChange={handleFieldChange}
                                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" />
                                    </FormField>

                                    <FormField id="employmentType" label="Employment Type">
                                        <input id="employmentType" name="employmentType" value={extractedJob.employmentType || ""} onChange={handleFieldChange}
                                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" />
                                    </FormField>

                                    <FormField id="workplaceType" label="Workplace Type">
                                        <input id="workplaceType" name="workplaceType" value={extractedJob.workplaceType || ""} onChange={handleFieldChange}
                                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" />
                                    </FormField>

                                    <FormField id="salary" label="Salary">
                                        <input id="salary" name="salary" value={extractedJob.salary || ""} onChange={handleFieldChange}
                                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" />
                                    </FormField>

                                    <FormField id="experience" label="Experience">
                                        <input id="experience" name="experience" value={extractedJob.experience || ""} onChange={handleFieldChange}
                                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" />
                                    </FormField>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold text-foreground">Skills and Role Details</h3>
                                {arrayFields.map((field) => (
                                    <FormField key={field.name} id={field.name} label={field.label}>
                                        <textarea id={field.name} name={field.name} rows={3} value={(extractedJob[field.name] || []).join("\n")} onChange={handleArrayChange} placeholder="Enter one item per line..."
                                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
                                        <p className="text-xs text-muted-foreground">Enter each item on a separate line.</p>
                                    </FormField>
                                ))}
                            </div>

                            <div className="space-y-3">
                                <h3 className="text-sm font-semibold text-foreground">Original Job Description</h3>
                                <textarea name="jobDescription" rows={6} maxLength={MAX_DESCRIPTION_LENGTH} value={extractedJob.jobDescription} onChange={handleFieldChange}
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
                            </div>

                            {saveError && (
                                <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                                    {saveError}
                                </div>
                            )}
                        </div>
                    )}

                    <div className="flex shrink-0 items-center justify-between gap-4 border-t border-border/60 bg-card px-6 py-4">
                        <Button type="button" variant="ghost" className="h-11 px-5" disabled={saving} onClick={() => {
                            setExtractedJob(null)
                            setSaveError("")
                        }}> Cancel
                        </Button>

                        <Button type="button" className="h-11 min-w-[190px] px-6" onClick={handleSave} disabled={saving || !extractedJob?.company?.trim() || !extractedJob?.jobTitle?.trim()}>
                            {saving ? (
                                <>
                                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="mr-2 h-4 w-4" />Create Application
                                </>
                            )}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </PageContainer>
    )
}

export default ImportJob