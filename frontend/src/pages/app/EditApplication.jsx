import { useState, useEffect, useRef } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import PageContainer from "@/components/layout/PageContainer";
import PageHeader from "@/components/layout/PageHeader";
import FormField from "@/components/common/FormField";

import { Button } from "@/components/ui/button";
import { getApplicationById, updateApplication } from "@/services/applicationService";

function EditApplication() {
    const navigate = useNavigate()
    const { id } = useParams()

    const [formData, setFormData] = useState({ company: '', jobTitle: '', jobUrl: '', location: '', employmentType: 'Full-time', workplaceType: '', salary: '', experience: '', requiredSkills: [], preferredSkills: [], responsibilities: [], qualifications: [], benefits: [], status: 'Applied', appliedDate: '', notes: '', jobDescription: '' })
    const [arrayText, setArrayText] = useState({ requiredSkills: '', preferredSkills: '', responsibilities: '', qualifications: '', benefits: '' })

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const submitInProgress = useRef(false)
    const [loadError, setLoadError] = useState(null)
    const [error, setError] = useState(null)

    const normalizeArray = (value) => Array.isArray(value) ? value.filter((item) => typeof item === "string" && item.trim()) : []
    const parseArrayText = (value) => value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean)

    useEffect(() => {
        const loadApplication = async () => {
            try {
                setLoading(true)
                setLoadError(null)
                setError(null)
                const data = await getApplicationById(id)
                const application = data?.application
                if (!application || typeof application !== 'object' || Array.isArray(application)) {
                    setLoadError('Application not found.')
                    return
                }

                const requiredSkills = normalizeArray(application.requiredSkills)
                const preferredSkills = normalizeArray(application.preferredSkills)
                const responsibilities = normalizeArray(application.responsibilities)
                const qualifications = normalizeArray(application.qualifications)
                const benefits = normalizeArray(application.benefits)

                setFormData({
                    company: application.company || '', jobTitle: application.jobTitle || '',
                    jobUrl: application.jobUrl || '', location: application.location || '',
                    employmentType: application.employmentType || 'Full-time', status: application.status || 'Applied',
                    workplaceType: application.workplaceType || '', salary: application.salary || '',
                    experience: application.experience || '', requiredSkills, preferredSkills,
                    responsibilities, qualifications, benefits,
                    appliedDate: application.appliedDate ? application.appliedDate.slice(0, 10) : '',
                    notes: application.notes || '', jobDescription: application.jobDescription || ''
                })
                setArrayText({
                    requiredSkills: requiredSkills.join("\n"),
                    preferredSkills: preferredSkills.join("\n"),
                    responsibilities: responsibilities.join("\n"),
                    qualifications: qualifications.join("\n"),
                    benefits: benefits.join("\n")
                })
            }
            catch (error) {
                console.error('Failed to load application.', error)
                setLoadError(error.response?.data?.message || 'Failed to load application.')
            }
            finally {
                setLoading(false)
            }
        }
        loadApplication()
    }, [id])

    const handleChange = (event) => {
        const { name, value } = event.target
        setFormData((previous) => ({ ...previous, [name]: value }))
    }

    const handleArrayChange = (event) => {
        const { name, value } = event.target
        setArrayText((previous) => ({ ...previous, [name]: value }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        if (submitInProgress.current) return
        submitInProgress.current = true

        try {
            setSaving(true)
            setError(null)
            await updateApplication(id, {
                ...formData,
                workplaceType: formData.workplaceType || null,
                requiredSkills: parseArrayText(arrayText.requiredSkills),
                preferredSkills: parseArrayText(arrayText.preferredSkills),
                responsibilities: parseArrayText(arrayText.responsibilities),
                qualifications: parseArrayText(arrayText.qualifications),
                benefits: parseArrayText(arrayText.benefits)
            })
            navigate(`/applications/${id}`)
        }
        catch (error) {
            console.error('Failed to update application', error)
            setError(error.response?.data?.message || 'Failed to update application.')
        }
        finally {
            submitInProgress.current = false
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <PageContainer>
                <div className="max-w-4xl">
                    <p className="text-sm text-muted-foreground">Loading application...</p>
                </div>
            </PageContainer>
        )
    }

    if (loadError) {
        return (
            <PageContainer>
                <div className="max-w-4xl space-y-4">
                    <p className="text-sm text-destructive">{loadError}</p>
                    <Button variant="outline" onClick={() => navigate("/applications")}>
                        <ArrowLeft className="mr-2 h-4 w-4" />Back to Applications
                    </Button>
                </div>
            </PageContainer>
        )
    }

    return (
        <PageContainer>
            <div className="max-w-4xl space-y-8">
                <div className="space-y-4">
                    <Button variant="ghost" className="-ml-2" onClick={() => navigate(`/applications/${id}`)}>
                        <ArrowLeft className="mr-2 h-4 w-4" />Back to Application
                    </Button>
                    <PageHeader title="Edit Application" description="Update the details of your job application." />
                </div>

                <form onSubmit={handleSubmit} aria-busy={saving} className="rounded-xl border border-border/60 bg-card p-6 shadow-sm">
                    <div className="space-y-8">
                        <section className="space-y-4">
                            <h2 className="text-lg font-semibold text-foreground">Basic Information</h2>
                            <div className="grid gap-6 sm:grid-cols-2">
                                <FormField id="company" label="Company" required>
                                    <input id="company" name="company" type="text" value={formData.company} onChange={handleChange} required
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                                </FormField>

                                <FormField id="jobTitle" label="Job Title" required>
                                    <input id="jobTitle" name="jobTitle" type="text" value={formData.jobTitle} onChange={handleChange} required
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                                </FormField>

                                <FormField id="location" label="Location">
                                    <input id="location" name="location" type="text" value={formData.location} onChange={handleChange} placeholder="Delhi, Remote, Hyderabad..."
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                                </FormField>

                                <FormField id="jobUrl" label="Job URL">
                                    <input id="jobUrl" name="jobUrl" type="url" value={formData.jobUrl} onChange={handleChange} placeholder="https://example.com/job"
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                                </FormField>
                            </div>
                        </section>

                        <section className="space-y-4 border-t border-border/60 pt-6">
                            <h2 className="text-lg font-semibold text-foreground">Employment Details</h2>
                            <div className="grid gap-6 sm:grid-cols-2">
                                <FormField id="employmentType" label="Employment Type">
                                    <select id="employmentType" name="employmentType" value={formData.employmentType} onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
                                        <option value="Full-time">Full-time</option>
                                        <option value="Part-time">Part-time</option>
                                        <option value="Contract">Contract</option>
                                        <option value="Internship">Internship</option>
                                        <option value="Freelance">Freelance</option>
                                    </select>
                                </FormField>

                                <FormField id="workplaceType" label="Workplace Type">
                                    <select id="workplaceType" name="workplaceType" value={formData.workplaceType} onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
                                        <option value="">Not specified</option>
                                        <option value="Remote">Remote</option>
                                        <option value="Hybrid">Hybrid</option>
                                        <option value="On-site">On-site</option>
                                    </select>
                                </FormField>
                            </div>
                        </section>

                        <section className="space-y-4 border-t border-border/60 pt-6">
                            <h2 className="text-lg font-semibold text-foreground">Compensation &amp; Experience</h2>
                            <div className="grid gap-6 sm:grid-cols-2">
                                <FormField id="salary" label="Salary">
                                    <input id="salary" name="salary" type="text" maxLength={150} value={formData.salary} onChange={handleChange} placeholder="e.g. $80,000-$100,000 per year"
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                                </FormField>

                                <FormField id="experience" label="Experience">
                                    <input id="experience" name="experience" type="text" maxLength={150} value={formData.experience} onChange={handleChange} placeholder="e.g. 3+ years"
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                                </FormField>
                            </div>
                        </section>

                        <section className="space-y-4 border-t border-border/60 pt-6">
                            <h2 className="text-lg font-semibold text-foreground">Skills</h2>
                            <div className="grid gap-6 sm:grid-cols-2">
                                <FormField id="requiredSkills" label="Required Skills">
                                    <textarea id="requiredSkills" name="requiredSkills" rows={5} value={arrayText.requiredSkills} onChange={handleArrayChange} placeholder="Enter one skill per line"
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                                </FormField>

                                <FormField id="preferredSkills" label="Preferred Skills">
                                    <textarea id="preferredSkills" name="preferredSkills" rows={5} value={arrayText.preferredSkills} onChange={handleArrayChange} placeholder="Enter one skill per line"
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                                </FormField>
                            </div>
                        </section>

                        <section className="space-y-4 border-t border-border/60 pt-6">
                            <h2 className="text-lg font-semibold text-foreground">Role Details</h2>
                            <div className="grid gap-6 sm:grid-cols-2">
                                <FormField id="responsibilities" label="Responsibilities">
                                    <textarea id="responsibilities" name="responsibilities" rows={5} value={arrayText.responsibilities} onChange={handleArrayChange} placeholder="Enter one responsibility per line"
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                                </FormField>

                                <FormField id="qualifications" label="Qualifications">
                                    <textarea id="qualifications" name="qualifications" rows={5} value={arrayText.qualifications} onChange={handleArrayChange} placeholder="Enter one qualification per line"
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                                </FormField>

                                <div className="sm:col-span-2">
                                    <FormField id="benefits" label="Benefits">
                                        <textarea id="benefits" name="benefits" rows={4} value={arrayText.benefits} onChange={handleArrayChange} placeholder="Enter one benefit per line"
                                            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                                    </FormField>
                                </div>
                            </div>
                        </section>

                        <section className="space-y-4 border-t border-border/60 pt-6">
                            <h2 className="text-lg font-semibold text-foreground">Application Tracking</h2>
                            <div className="grid gap-6 sm:grid-cols-2">
                                <FormField id="status" label="Application Status">
                                    <select id="status" name="status" value={formData.status} onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
                                        <option value="Wishlist">Wishlist</option>
                                        <option value="Applied">Applied</option>
                                        <option value="Screening">Screening</option>
                                        <option value="Interview">Interview</option>
                                        <option value="Offer">Offer</option>
                                        <option value="Rejected">Rejected</option>
                                        <option value="Withdrawn">Withdrawn</option>
                                    </select>
                                </FormField>

                                <FormField id="appliedDate" label="Applied Date">
                                    <input id="appliedDate" name="appliedDate" type="date" value={formData.appliedDate} onChange={handleChange}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                                </FormField>
                            </div>
                        </section>

                        <section className="space-y-4 border-t border-border/60 pt-6">
                            <h2 className="text-lg font-semibold text-foreground">Notes &amp; Job Description</h2>
                            <div className="grid gap-6">
                                <FormField id="notes" label="Notes">
                                    <textarea id="notes" name="notes" rows={4} maxLength={2000} value={formData.notes} onChange={handleChange} placeholder="Recruiter name, salary range, referral, anything worth remembering..."
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                                    <p className="text-xs text-muted-foreground">Optional. Up to 2,000 characters.</p>
                                </FormField>

                                <FormField id="jobDescription" label="Job Description">
                                    <textarea id="jobDescription" name="jobDescription" rows={8} maxLength={10000} value={formData.jobDescription} onChange={handleChange} placeholder="Paste the job description here to keep it with this application."
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                                    <p className="text-xs text-muted-foreground">Optional. Up to 10,000 characters.</p>
                                </FormField>
                            </div>
                        </section>
                    </div>

                    {error && (<p className="mt-6 text-sm text-destructive">{error}</p>)}
                    <div className="mt-8 flex items-center justify-end gap-3 border-t border-border/60 pt-6">
                        <Button type="button" variant="outline" disabled={saving} onClick={() => navigate(`/applications/${id}`)}>Cancel</Button>
                        <Button type="submit" disabled={saving} > <Save className="mr-2 h-4 w-4" /> {saving ? "Saving..." : "Save Changes"} </Button>
                    </div>
                </form>
            </div>
        </PageContainer>
    )
}

export default EditApplication