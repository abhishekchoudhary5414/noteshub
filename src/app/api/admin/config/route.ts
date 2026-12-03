import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

const ALLOWED_CATEGORIES = ['university', 'course', 'branch', 'semester', 'subject', 'chapter'] as const;

async function ensureConfigTable() {
  await query(`
    CREATE TABLE IF NOT EXISTS public.academic_config (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      category TEXT NOT NULL,
      value TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (category, value)
    )
  `);
}

export async function GET() {
  try {
    await ensureConfigTable();
    const res = await query('SELECT * FROM public.academic_config ORDER BY category ASC, value ASC');
    const grouped: Record<string, string[]> = {
      university: [],
      course: [],
      branch: [],
      semester: [],
      subject: [],
      chapter: [],
    };
    for (const row of res.rows) {
      if (grouped[row.category]) grouped[row.category].push(row.value);
    }
    return NextResponse.json({ success: true, data: res.rows, grouped });
  } catch (error) {
    console.error('Config GET error:', error);
    return NextResponse.json({ error: 'Failed to load config' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const isAdmin = request.cookies.get('isAdminLoggedIn')?.value === 'true';
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureConfigTable();
    const { category, value } = await request.json();
    const cleanCat = String(category || '').trim().toLowerCase();
    const cleanVal = String(value || '').trim();

    if (!ALLOWED_CATEGORIES.includes(cleanCat as any) || !cleanVal) {
      return NextResponse.json({ error: 'Valid category and value are required' }, { status: 400 });
    }

    const res = await query(
      `INSERT INTO public.academic_config (category, value)
       VALUES ($1, $2)
       ON CONFLICT (category, value) DO NOTHING
       RETURNING *`,
      [cleanCat, cleanVal]
    );

    return NextResponse.json({ success: true, data: res.rows[0] || { category: cleanCat, value: cleanVal } }, { status: 201 });
  } catch (error) {
    console.error('Config POST error:', error);
    return NextResponse.json({ error: 'Failed to add config item' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const isAdmin = request.cookies.get('isAdminLoggedIn')?.value === 'true';
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureConfigTable();
    const { id } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }
    await query('DELETE FROM public.academic_config WHERE id = $1', [id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Config DELETE error:', error);
    return NextResponse.json({ error: 'Failed to delete config item' }, { status: 500 });
  }
}
