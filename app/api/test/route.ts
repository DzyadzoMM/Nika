// app/api/test/route.ts
import { NextResponse } from "next/server";
import { pool } from "@/db/db";

export async function GET() {
  const result = await pool.query("SELECT * FROM neon_auth.user");
  return NextResponse.json(result.rows);
}
