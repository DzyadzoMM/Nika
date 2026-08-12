import { NextResponse } from "next/server";
import { pool } from "@/db/db";

// PUT: оновлення користувача за UUID
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const body = await req.json();
  const result = await pool.query(
    `UPDATE neon_auth.user
     SET name = $1, image = $2, updatedAt = NOW()
     WHERE id = $3
     RETURNING *`,
    [body.name, body.image, params.id]
  );
  return NextResponse.json({ success: true, user: result.rows[0] });
}

// DELETE: видалення користувача за UUID
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const result = await pool.query(
    `DELETE FROM neon_auth.user WHERE id = $1 RETURNING *`,
    [params.id]
  );
  return NextResponse.json({ success: true, user: result.rows[0] });
}
