import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// GET /api/reviews?projectId=...                  -> all stakeholders + reviews for a project (company view)
// GET /api/reviews?projectId=...&stakeholderId=... -> one stakeholder's review for a project (stakeholder view)
export async function GET(request: Request) {
  const url = new URL(request.url);
  const projectId = url.searchParams.get("projectId");
  const stakeholderId = url.searchParams.get("stakeholderId");

  if (!projectId) {
    return NextResponse.json({ error: "projectId is required" }, { status: 400 });
  }

  try {
    if (stakeholderId) {
      const review = await prisma.reviews.findFirst({
        where: { project_id: projectId, stakeholder_id: stakeholderId },
        select: { review_id: true, review: true, stakeholder_type: true },
      });
      if (!review) {
        return NextResponse.json({ error: "You are not a stakeholder of this project" }, { status: 404 });
      }
      return NextResponse.json(review, { status: 200 });
    }

    const reviews = await prisma.reviews.findMany({
      where: { project_id: projectId },
      select: {
        review_id: true,
        review: true,
        stakeholder_type: true,
        stakeholders: { select: { stakeholder_name: true } },
      },
    });

    return NextResponse.json(
      reviews.map((r) => ({
        review_id: r.review_id,
        review: r.review,
        stakeholder_type: r.stakeholder_type,
        stakeholder_name: r.stakeholders.stakeholder_name,
      })),
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return NextResponse.json({ error: "Error fetching reviews" }, { status: 500 });
  }
}

// PUT /api/reviews  { stakeholder_id, project_id, review } -> save a stakeholder's review
export async function PUT(request: Request) {
  try {
    const { stakeholder_id, project_id, review } = await request.json();

    if (!stakeholder_id || !project_id || typeof review !== "string" || review.trim() === "") {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await prisma.reviews.updateMany({
      where: { stakeholder_id, project_id },
      data: { review: review.trim() },
    });

    if (result.count === 0) {
      return NextResponse.json({ error: "You are not a stakeholder of this project" }, { status: 404 });
    }

    return NextResponse.json({ message: "Review saved" }, { status: 200 });
  } catch (error) {
    console.error("Error saving review:", error);
    return NextResponse.json({ error: "Error saving review" }, { status: 500 });
  }
}
