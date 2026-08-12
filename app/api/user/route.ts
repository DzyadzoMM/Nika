import { NextResponse } from "next/server";
import { pool } from "@/db/db";

// GET: список користувачів
export async function GET() {
  const result = await pool.query("SELECT * FROM neon_auth.user");
  return NextResponse.json(result.rows);
}

// POST: створення нового користувача
export async function POST(req: Request) {
  const body = await req.json();
 const result = await pool.query(
  `INSERT INTO neon_auth.user (name, email, image, "emailVerified")
   VALUES ($1, $2, $3, $4)
   RETURNING *`,
  [body.name, body.email, body.image, false]
);

  return NextResponse.json({ success: true, user: result.rows[0] });
}
