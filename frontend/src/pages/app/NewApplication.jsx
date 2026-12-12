import { useRef, useState } from "react"
import { ArrowLeft, Save } from "lucide-react"
import { useNavigate } from "react-router-dom"

import PageContainer from "@/components/layout/PageContainer"
import PageHeader from "@/components/layout/PageHeader"
import FormField from "@/components/common/FormField"

import { Button } from "@/components/ui/button"
import { createApplication } from "@/services/applicationService"

const employmentTypes = ["Full-time", "Part-time", "Contract", "Internship", "Freelance"]
const workplaceTypes = ["Remote", "Hybrid", "On-site"]
const applicationStatuses = ["Wishlist", "Applied", "Screening", "Interview", "Offer", "Rejected", "Withdrawn"]
const arrayFieldNames = ["requiredSkills", "preferredSkills", "responsibilities", "qualifications", "benefits"]

const inputClassName = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
const textareaClassName = `${inputClassName} resize-y`

function NewApplication() {
    const navigate = useNavigate()

    const [formData, setFormData] = useState({ company: "", jobTitle: "", jobUrl: "", location: "", employmentType: "Full-time", workplaceType: "", salary: "", experience: "", status: "Applied", appliedDate: "", notes: "", jobDescription: "" })
    const [arrayText, setArrayText] = useState({ requiredSkills: "", preferredSkills: "", responsibilities: "", qualifications: "", benefits: "" })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const submitInProgress = useRef(false)

    const handleChange = (event) => {
        const { name, value } = event.target
        setFormData((previous) => ({ ...previous, [name]: value }))
        setError(null)
    }

    const handleArrayChange = (event) => {
        const { name, value } = event.target
        setArrayText((previous) => ({ ...previous, [name]: value }))
        setError(null)
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        if (submitInProgress.current) return

        if (!formData.company.trim() || !formData.jobTitle.trim()) {
            setError("Company and job title are required.")
            return
        }

        if (!employmentTypes.includes(formData.employmentType)
            || (formData.workplaceType && !workplaceTypes.includes(formData.workplaceType))
            || !applicationStatuses.includes(formData.status)) {
            setError("Please select valid employment, workplace, and application status values.")
            return
        }

        submitInProgress.current = true

        try {
            setLoading(true)
            setError(null)

            const applicationData = {
                ...formData, company: formData.company.trim(), jobTitle: formData.jobTitle.trim(),
                jobUrl: formData.jobUrl.trim(), location: formData.location.trim(),
                workplaceType: formData.workplaceType || null, appliedDate: formData.appliedDate || null,
                ...Object.fromEntries(arrayFieldNames.map((fieldName) => [fieldName, arrayText[fieldName].split(/\r?\n/).map((item) => item.trim()).filter(Boolean)]))
            }

            await createApplication(applicationData)
            navigate("/applications")
        }
        catch (error) {
            console.error("Failed to create application:", error)
            setError(error.response?.data?.message || "Failed to create application. Please try again.")
        }
        finally {
            submitInProgress.current = false
            setLoading(false)
        }
    }

    return (
        <PageContainer>
            <div className="mx-auto max-w-4xl space-y-8">
                <div className="space-y-4">
                    <Button variant="ghost" className="-ml-2" onClick={() => navigate("/applications")}>
                        <ArrowLeft className="mr-2 h-4 w-4" />Back to Applications
                    </Button>
                    <PageHeader title="Add Application" description="Add a new job application to your tracker." />
                </div>

                <form onSubmit={handleSubmit} aria-busy={loading} className="rounded-xl border border-border/60 bg-card p-5 shadow-sm sm:p-8">
                    <div className="space-y-8">
                        <section className="space-y-4">
                            <h2 className="text-lg font-semibold text-foreground">Basic Information</h2>
                            <div className="grid gap-5 sm:grid-cols-2">
                                <FormField id="company" label="Company" required>
                                    <input id="company" name="company" type="text" value={formData.company} onChange={handleChange} placeholder="e.g. Google" required
                                        className={inputClassName} />
                                </FormField>

                                <FormField id="jobTitle" label="Job Title" required>
                                    <input id="jobTitle" name="jobTitle" type="text" value={formData.jobTitle} onChange={handleChange} placeholder="e.g. Software Engineer" required
                                        className={inputClassName} />
                                </FormField>

                                <FormField id="location" label="Location (optional)">
                                    <input id="location" name="location" type="text" value={formData.location} onChange={handleChange} placeholder="e.g. Delhi or Remote"
                                        className={inputClassName} />
                                </FormField>

                                <FormField id="jobUrl" label="Job URL (optional)">
                                    <input id="jobUrl" name="jobUrl" type="url" value={formData.jobUrl} onChange={handleChange} placeholder="https://example.com/job"
                                        className={inputClassName} />
                                </FormField>
                            </div>
                        </section>

                        <section className="space-y-4 border-t border-border/60 pt-6">
                            <h2 className="text-lg font-semibold text-foreground">Employment Details</h2>
                            <div className="grid gap-5 sm:grid-cols-2">
                                <FormField id="employmentType" label="Employment Type (optional)">
                                    <select id="employmentType" name="employmentType" value={formData.employmentType} onChange={handleChange}
                                        className={inputClassName}>
                                        {employmentTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                                    </select>
                                </FormField>

                                <FormField id="workplaceType" label="Workplace Type (optional)">
                                    <select id="workplaceType" name="workplaceType" value={formData.workplaceType} onChange={handleChange}
                                        className={inputClassName}>
                                        <option value="">Not specified</option>
                                        {workplaceTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                                    </select>
                                </FormField>
                            </div>
                        </section>

                        <section className="space-y-4 border-t border-border/60 pt-6">
                            <h2 className="text-lg font-semibold text-foreground">Compensation &amp; Experience</h2>
                            <div className="grid gap-5 sm:grid-cols-2">
                                <FormField id="salary" label="Salary (optional)">
                                    <input id="salary" name="salary" type="text" maxLength={150} value={formData.salary} onChange={handleChange} placeholder="e.g. $80,000-$100,000 per year"
                                        className={inputClassName} />
                                </FormField>

                                <FormField id="experience" label="Experience (optional)">
                                    <input id="experience" name="experience" type="text" maxLength={150} value={formData.experience} onChange={handleChange} placeholder="e.g. 3+ years"
                                        className={inputClassName} />
                                </FormField>
                            </div>
                        </section>

                        <section className="space-y-4 border-t border-border/60 pt-6">
                            <h2 className="text-lg font-semibold text-foreground">Skills</h2>
                            <div className="grid gap-5 sm:grid-cols-2">
                                <FormField id="requiredSkills" label="Required Skills (optional)">
                                    <textarea id="requiredSkills" name="requiredSkills" rows={4} value={arrayText.requiredSkills} onChange={handleArrayChange} placeholder="Enter one skill per line"
                                        className={textareaClassName} />
                                </FormField>

                                <FormField id="preferredSkills" label="Preferred Skills (optional)">
                                    <textarea id="preferredSkills" name="preferredSkills" rows={4} value={arrayText.preferredSkills} onChange={handleArrayChange} placeholder="Enter one skill per line"
                                        className={textareaClassName} />
                                </FormField>
                            </div>
                            <p className="text-xs text-muted-foreground">Enter each skill on a separate line.</p>
                        </section>

                        <section className="space-y-4 border-t border-border/60 pt-6">
                            <h2 className="text-lg font-semibold text-foreground">Role Details</h2>
                            <div className="grid gap-5 sm:grid-cols-2">
                                <FormField id="responsibilities" label="Responsibilities (optional)">
                                    <textarea id="responsibilities" name="responsibilities" rows={4} value={arrayText.responsibilities} onChange={handleArrayChange} placeholder="Enter one responsibility per line"
                                        className={textareaClassName} />
                                </FormField>

                                <FormField id="qualifications" label="Qualifications (optional)">
                                    <textarea id="qualifications" name="qualifications" rows={4} value={arrayText.qualifications} onChange={handleArrayChange} placeholder="Enter one qualification per line"
                                        className={textareaClassName} />
                                </FormField>

                                <div className="sm:col-span-2">
                                    <FormField id="benefits" label="Benefits (optional)">
                                        <textarea id="benefits" name="benefits" rows={3} value={arrayText.benefits} onChange={handleArrayChange} placeholder="Enter one benefit per line"
                                            className={textareaClassName} />
                                    </FormField>
                                </div>
                            </div>
                            <p className="text-xs text-muted-foreground">Enter each item on a separate line.</p>
                        </section>

                        <section className="space-y-4 border-t border-border/60 pt-6">
                            <h2 className="text-lg font-semibold text-foreground">Application Tracking</h2>
                            <div className="grid gap-5 sm:grid-cols-2">
                                <FormField id="status" label="Application Status">
                                    <select id="status" name="status" value={formData.status} onChange={handleChange}
                                        className={inputClassName}>
                                        {applicationStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                                    </select>
                                </FormField>

                                <FormField id="appliedDate" label="Applied Date (optional)">
                                    <input id="appliedDate" name="appliedDate" type="date" value={formData.appliedDate} onChange={handleChange}
                                        className={inputClassName} />
                                </FormField>
                            </div>
                            <p className="text-xs text-muted-foreground">Leave the date blank for wishlist applications or if it is unknown.</p>
                        </section>

                        <section className="space-y-4 border-t border-border/60 pt-6">
                            <h2 className="text-lg font-semibold text-foreground">Notes &amp; Job Description</h2>
                            <FormField id="notes" label="Notes (optional)">
                                <textarea id="notes" name="notes" rows={3} maxLength={2000} value={formData.notes} onChange={handleChange} placeholder="Recruiter name, referral, or anything worth remembering..."
                                    className={textareaClassName} />
                                <p className="text-xs text-muted-foreground">Up to 2,000 characters.</p>
                            </FormField>

                            <FormField id="jobDescription" label="Job Description (optional)">
                                <textarea id="jobDescription" name="jobDescription" rows={6} maxLength={10000} value={formData.jobDescription} onChange={handleChange} placeholder="Paste the job description here to keep it with this application."
                                    className={textareaClassName} />
                                <p className="text-xs text-muted-foreground">Up to 10,000 characters.</p>
                            </FormField>
                        </section>
                    </div>

                    {error && (
                        <div role="alert" className="mt-6 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3">
                            <p className="text-sm text-destructive">{error}</p>
                        </div>
                    )}

                    <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border/60 pt-6 sm:flex-row sm:justify-end">
                        <Button type="button" variant="outline" onClick={() => navigate("/applications")} disabled={loading}>Cancel</Button>
                        <Button type="submit" disabled={loading}>
                            <Save className="mr-2 h-4 w-4" />{loading ? "Saving..." : "Save Application"}
                        </Button>
                    </div>
                </form>
            </div>
        </PageContainer>
    )
}

export default NewApplication