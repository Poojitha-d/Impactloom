"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GlowCard } from "@/components/GlowCard";
import { motion } from "framer-motion";
import { GradientBorderButton } from "@/components/GradientBorderButton";
import { Store } from "lucide-react";

export default function ProjectsDashboard() {
  const router = useRouter();
  const [projects, setProjects] = useState<{ id: string; project_name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // The stakeholder's id is saved by the stakeholder login page
    let stakeholderId: string | null = null;
    try {
      stakeholderId = localStorage.getItem("stakeholderId");
    } catch {}

    if (!stakeholderId) {
      router.push("/login_stake");
      return;
    }

    async function fetchProjects() {
      try {
        const response = await fetch(`/api/projects_stake?stakeholderId=${stakeholderId}`);
        if (!response.ok) throw new Error("Error fetching projects");
        setProjects(await response.json());
      } catch (err) {
        console.error(err);
        setError("Could not load your projects. Please refresh the page.");
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, [router]);

  return (
    <div className="bg-background min-h-screen py-16 px-4">
      <motion.div className="text-center mb-12">
        <p className="text-3xl text-primary text-white">Join and track CSR initiatives</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="flex justify-center mb-12"
      >
        <GradientBorderButton>
          <Link href="/marketplace_stake" className="flex items-center">
            <Store className="mr-2 h-5 w-5" /> Explore Community
          </Link>
        </GradientBorderButton>
      </motion.div>

      {loading ? (
        <p className="text-white text-center">Loading your projects...</p>
      ) : error ? (
        <p className="text-red-400 text-center">{error}</p>
      ) : projects.length === 0 ? (
        <p className="text-white text-center">
          No projects assigned yet. A company adds you to its projects from its Stakeholders tab.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project) => (
            <Link key={project.id} href={`/projects_stake/${project.id}`}>
              <GlowCard
                className="w-full h-48 cursor-pointer transition-transform duration-300 hover:scale-105"
                hue={120}
                size={200}
                border={2}
                radius={10}
              >
                <div className="flex items-center justify-center h-full p-6">
                  <h2 className="text-2xl font-bold text-white text-center">{project.project_name}</h2>
                </div>
              </GlowCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
