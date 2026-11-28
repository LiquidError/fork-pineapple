import { NextResponse } from "next/server";

/**
 * The community-workflow catalog is an optional feature in this fork. Upstream
 * proxies to a hosted service; Fork Pineapple makes no such call unless the
 * operator explicitly sets COMMUNITY_WORKFLOWS_API_URL to an endpoint they
 * control. With the variable unset, the Templates view simply has no
 * community section.
 */
const COMMUNITY_WORKFLOWS_API_URL = process.env.COMMUNITY_WORKFLOWS_API_URL?.trim();

/**
 * GET: List all community workflows from the configured API.
 */
export async function GET() {
  if (!COMMUNITY_WORKFLOWS_API_URL) {
    return NextResponse.json({ success: true, workflows: [] });
  }

  try {
    const response = await fetch(COMMUNITY_WORKFLOWS_API_URL, {
      headers: {
        Accept: "application/json",
      },
      // Cache for 5 minutes
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      console.error(
        "Error fetching community workflows:",
        response.status,
        response.statusText
      );
      return NextResponse.json(
        {
          success: false,
          error: "Failed to fetch community workflows",
        },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error listing community workflows:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to list community workflows",
      },
      { status: 500 }
    );
  }
}
