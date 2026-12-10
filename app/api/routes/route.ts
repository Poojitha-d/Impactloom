import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// GET /api/routes: list all stakeholders for the "Add stakeholder" dropdown
export async function GET() {
  try {
    const stakeholders = await prisma.stakeholders.findMany({
      select: { id: true, stakeholder_name: true },
      orderBy: { stakeholder_name: "asc" },
    });
    return NextResponse.json(stakeholders, { status: 200 });
  } catch (error) {
    console.error("Error fetching stakeholders:", error);
    return NextResponse.json({ error: "Error fetching stakeholders" }, { status: 500 });
  }
}

// POST /api/routes: link a stakeholder to a project (creates a review row with an empty review)
export async function POST(req: Request) {
  try {
    const { stakeholder_id, project_id, stakeholder_type } = await req.json();

    if (!stakeholder_id || !project_id || !stakeholder_type) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Already linked? Don't create a duplicate row
    const existing = await prisma.reviews.findFirst({ where: { stakeholder_id, project_id } });
    if (existing) {
      return NextResponse.json({ ...existing, message: "This stakeholder is already added to the project." }, { status: 200 });
    }

    const newReview = await prisma.reviews.create({
      data: {
        stakeholder_id,
        project_id,
        stakeholder_type,
        review: "",
      },
    });

    return NextResponse.json(newReview, { status: 201 });
  } catch (error) {
    console.error("Error creating review:", error);
    return NextResponse.json({ error: "Error creating review" }, { status: 500 });
  }
}
