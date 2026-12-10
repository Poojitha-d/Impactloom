"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowLeft, Calendar, IndianRupee, Users } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { GlowCard } from "@/components/GlowCard"
import { GradientBorderButton } from "@/components/GradientBorderButton"
import ReportsTabContent from "@/components/ReportsTabContent"

interface Project {
  id: string
  project_name: string
  description: string
  budget: number
  targeted_outcome: string
  beneficiaries: number
  important_fields: string | null
  start_date: string
  end_date: string
}

const MIN_REVIEW_WORDS = 10

export default function StakeholderProjectDetail() {
  const params = useParams()
  const router = useRouter()
  const projectId = Array.isArray(params.id) ? params.id[0] : (params.id as string)

  const [project, setProject] = useState<Project | null>(null)
  const [stakeholderId, setStakeholderId] = useState<string | null>(null)
  const [stakeholderType, setStakeholderType] = useState("")
  const [reviewText, setReviewText] = useState("")
  const [savedReview, setSavedReview] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let id: string | null = null
    try {
      id = localStorage.getItem("stakeholderId")
    } catch {}

    if (!id) {
      router.push("/login_stake")
      return
    }
    setStakeholderId(id)

    async function load() {
      try {
        // Project details
        const projectRes = await fetch(`/api/fetch/${projectId}`)
        if (!projectRes.ok) throw new Error("Project not found")
        setProject(await projectRes.json())

        // This stakeholder's existing review (also confirms they belong to this project)
        const reviewRes = await fetch(`/api/reviews?projectId=${projectId}&stakeholderId=${id}`)
        if (reviewRes.status === 404) {
          setError("You have not been added to this project.")
          return
        }
        if (reviewRes.ok) {
          const data = await reviewRes.json()
          setStakeholderType(data.stakeholder_type || "")
          setSavedReview(data.review || "")
          setReviewText(data.review || "")
        }
      } catch (err) {
        console.error(err)
        setError("Could not load this project. Please go back and try again.")
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [projectId, router])

  async function handleSubmitReview() {
    const text = reviewText.trim()
    if (text.split(/\s+/).filter(Boolean).length < MIN_REVIEW_WORDS) {
      alert(`Your review must be at least ${MIN_REVIEW_WORDS} words.`)
      return
    }

    setSaving(true)
    try {
      const response = await fetch("/api/reviews", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stakeholder_id: stakeholderId, project_id: projectId, review: text }),
      })
      if (!response.ok) throw new Error((await response.json()).error || "Could not save review")
      setSavedReview(text)
      alert("Review submitted successfully!")
    } catch (err) {
      console.error(err)
      alert("Could not save your review. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="text-center text-white text-lg py-12">Loading...</div>
  }

  if (error || !project) {
    return (
      <div className="max-w-5xl mx-auto py-12 px-4 text-center">
        <p className="text-red-400 mb-6">{error || "Project not found."}</p>
        <GradientBorderButton onClick={() => router.push("/projects_stake")}>Back to my projects</GradientBorderButton>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <GradientBorderButton onClick={() => router.push("/projects_stake")} className="mb-4">
            <ArrowLeft className="h-4 w-4" />
          </GradientBorderButton>
          <GlowCard className="w-full mb-8" hue={210} size={300} border={2} radius={16}>
            <div className="p-6">
              <h1 className="text-4xl font-bold text-primary text-white">{project.project_name}</h1>
              <p className="mt-2 text-xl text-muted-foreground">{project.description}</p>
              {stakeholderType && (
                <p className="mt-3 text-sm text-gray-400">
                  Your role: <span className="text-white">{stakeholderType}</span>
                </p>
              )}
            </div>
          </GlowCard>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Budget</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center">
                <IndianRupee className="h-8 w-8 text-primary mr-2" />
                <span className="text-2xl font-bold">₹{project.budget.toLocaleString("en-IN")}</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center">
                <Calendar className="h-6 w-6 text-primary mr-2" />
                <span>
                  {new Date(project.start_date).toLocaleDateString("en-IN")} -{" "}
                  {new Date(project.end_date).toLocaleDateString("en-IN")}
                </span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Beneficiaries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center">
                <Users className="h-8 w-8 text-primary mr-2" />
                <span className="text-2xl font-bold">{project.beneficiaries.toLocaleString("en-IN")}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-primary/10">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="review">Review</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Card>
              <CardHeader>
                <CardTitle>Project Overview</CardTitle>
                <CardDescription>Key information about {project.project_name}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <p>{project.description}</p>
                <p>
                  <span className="font-semibold">Targeted outcome:</span> {project.targeted_outcome}
                </p>
                <p>
                  <span className="font-semibold">Beneficiaries:</span>{" "}
                  {project.beneficiaries.toLocaleString("en-IN")} people
                </p>
                {project.important_fields && (
                  <p>
                    <span className="font-semibold">Key figures:</span> {project.important_fields}
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports">
            <ReportsTabContent project={project} />
          </TabsContent>

          <TabsContent value="review">
            <Card>
              <CardHeader>
                <CardTitle>{savedReview ? "Your Review" : "Submit Your Review"}</CardTitle>
                <CardDescription>
                  {savedReview
                    ? "The company can see this review. You can edit it and submit again."
                    : "Share your feedback on this project. The company will see it in its Stakeholders tab."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <textarea
                  className="w-full p-3 border rounded-md bg-gray-800 text-white"
                  placeholder={`Write your review here (at least ${MIN_REVIEW_WORDS} words)...`}
                  rows={4}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                />
                <GradientBorderButton className="mt-4" onClick={handleSubmitReview} disabled={saving}>
                  {saving ? "Saving..." : savedReview ? "Update Review" : "Submit Review"}
                </GradientBorderButton>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
