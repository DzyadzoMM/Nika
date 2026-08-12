import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { pool } from "@/db/db";

export async function POST(req: Request) {
    try {
        const { email, password, name } = await req.json();

        if (!email || !password) {
            return NextResponse.json(
                { error: "Email та пароль обов'язкові" },
                { status: 400 }
            );
        }

        if (password.length < 6) {
            return NextResponse.json(
                { error: "Пароль має бути мінімум 6 символів" },
                { status: 400 }
            );
        }

        const existing = await pool.query(
            `SELECT id FROM users WHERE email = $1`,
            [email]
        );

        if (existing.rows.length > 0) {
            return NextResponse.json(
                { error: "Користувач з таким email вже існує" },
                { status: 409 }
            );
        }

        const hash = await bcrypt.hash(password, 10);

        const { rows } = await pool.query(
            `INSERT INTO users (email, password, name) VALUES ($1, $2, $3) RETURNING id, email, name`,
            [email, hash, name ?? null]
        );

        return NextResponse.json({ user: rows[0] }, { status: 201 });
    } catch (err) {
        console.error("Register error:", err);
        return NextResponse.json(
            { error: "Помилка сервера" },
            { status: 500 }
        );
    }
}