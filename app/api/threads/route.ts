import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
    const searchParams = req.nextUrl.searchParams;
    const stack = searchParams.get("stack");

    let threads;
    if (stack) {
        threads = await db.getErrors({ stack });
    } else {
        threads = await db.getErrors();
    }

    return NextResponse.json({ threads });
}
