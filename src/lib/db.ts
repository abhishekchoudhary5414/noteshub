import { Pool, QueryResult, QueryResultRow } from 'pg';

const globalForPg = globalThis as unknown as { pgPool?: Pool };

export const pool =
  globalForPg.pgPool ||
  new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPg.pgPool = pool;
}

export async function query<T extends QueryResultRow = any>(text: string, params?: any[]): Promise<QueryResult<T>> {
  return pool.query<T>(text, params);
}

type Filter = { type: 'eq' | 'neq' | 'ilike' | 'gt'; column: string; value: any };

class NeonQueryBuilder implements PromiseLike<{ data: any; error: any; count?: number | null }> {
  private table: string;
  private op: 'select' | 'insert' | 'update' | 'delete' = 'select';
  private columns = '*';
  private filters: Filter[] = [];
  private orClause: string | null = null;
  private orderBy: { column: string; ascending: boolean } | null = null;
  private limitVal: number | null = null;
  private offsetVal: number | null = null;
  private singleRow = false;
  private maybeSingleRow = false;
  private payload: any = null;
  private returnSelect = false;

  constructor(table: string) {
    this.table = table.replace(/[^a-zA-Z0-9_]/g, '');
  }

  select(columns = '*') {
    if (this.op === 'select') {
      this.columns = columns;
    } else {
      this.returnSelect = true;
      if (columns) this.columns = columns;
    }
    return this;
  }

  insert(data: any) {
    this.op = 'insert';
    this.payload = data;
    return this;
  }

  update(data: any) {
    this.op = 'update';
    this.payload = data;
    return this;
  }

  delete() {
    this.op = 'delete';
    return this;
  }

  eq(column: string, value: any) {
    this.filters.push({ type: 'eq', column, value });
    return this;
  }

  neq(column: string, value: any) {
    this.filters.push({ type: 'neq', column, value });
    return this;
  }

  ilike(column: string, value: any) {
    this.filters.push({ type: 'ilike', column, value });
    return this;
  }

  gt(column: string, value: any) {
    this.filters.push({ type: 'gt', column, value });
    return this;
  }

  or(expr: string) {
    this.orClause = expr;
    return this;
  }

  order(column: string, opts?: { ascending?: boolean }) {
    this.orderBy = { column, ascending: opts?.ascending ?? true };
    return this;
  }

  limit(n: number) {
    this.limitVal = n;
    return this;
  }

  range(from: number, to: number) {
    this.offsetVal = from;
    this.limitVal = to - from + 1;
    return this;
  }

  single() {
    this.singleRow = true;
    return this;
  }

  maybeSingle() {
    this.maybeSingleRow = true;
    return this;
  }

  private buildWhere(params: any[]): string {
    const parts: string[] = [];
    for (const f of this.filters) {
      const col = `"${f.column.replace(/[^a-zA-Z0-9_]/g, '')}"`;
      params.push(f.value);
      const idx = params.length;
      if (f.type === 'eq') parts.push(`${col} = $${idx}`);
      else if (f.type === 'neq') parts.push(`${col} != $${idx}`);
      else if (f.type === 'ilike') parts.push(`${col} ILIKE $${idx}`);
      else if (f.type === 'gt') parts.push(`${col} > $${idx}`);
    }
    if (this.orClause) {
      const orParts = this.orClause.split(',').map((seg) => {
        const [col, op, ...rest] = seg.split('.');
        const val = rest.join('.');
        const safeCol = `"${col.replace(/[^a-zA-Z0-9_]/g, '')}"`;
        if (op === 'ilike') {
          params.push(val.replace(/\*/g, '%'));
          return `${safeCol} ILIKE $${params.length}`;
        }
        params.push(val);
        return `${safeCol} = $${params.length}`;
      });
      if (orParts.length > 0) parts.push(`(${orParts.join(' OR ')})`);
    }
    return parts.length > 0 ? `WHERE ${parts.join(' AND ')}` : '';
  }

  private async execute(): Promise<{ data: any; error: any; count?: number | null }> {
    try {
      const params: any[] = [];
      let sql = '';

      if (this.op === 'select') {
        const cols = this.columns === '*' ? '*' : this.columns;
        const where = this.buildWhere(params);
        const order = this.orderBy
          ? `ORDER BY "${this.orderBy.column.replace(/[^a-zA-Z0-9_]/g, '')}" ${this.orderBy.ascending ? 'ASC' : 'DESC'}`
          : '';
        const limit = this.limitVal ? `LIMIT ${Number(this.limitVal)}` : '';
        const offset = this.offsetVal ? `OFFSET ${Number(this.offsetVal)}` : '';
        sql = `SELECT ${cols} FROM public."${this.table}" ${where} ${order} ${limit} ${offset}`;
      } else if (this.op === 'insert') {
        const rows = Array.isArray(this.payload) ? this.payload : [this.payload];
        const keys = Object.keys(rows[0] || {});
        const colNames = keys.map((k) => `"${k.replace(/[^a-zA-Z0-9_]/g, '')}"`).join(', ');
        const valueGroups = rows.map((row) => {
          const placeholders = keys.map((k) => {
            params.push(row[k]);
            return `$${params.length}`;
          });
          return `(${placeholders.join(', ')})`;
        });
        sql = `INSERT INTO public."${this.table}" (${colNames}) VALUES ${valueGroups.join(', ')} RETURNING *`;
      } else if (this.op === 'update') {
        const keys = Object.keys(this.payload || {});
        const sets = keys.map((k) => {
          params.push(this.payload[k]);
          return `"${k.replace(/[^a-zA-Z0-9_]/g, '')}" = $${params.length}`;
        });
        const where = this.buildWhere(params);
        sql = `UPDATE public."${this.table}" SET ${sets.join(', ')} ${where} RETURNING *`;
      } else if (this.op === 'delete') {
        const where = this.buildWhere(params);
        sql = `DELETE FROM public."${this.table}" ${where} RETURNING *`;
      }

      const res = await pool.query(sql, params);
      if (this.singleRow) {
        if (res.rows.length === 0) {
          return { data: null, error: { message: 'Row not found', code: 'PGRST116' } };
        }
        return { data: res.rows[0], error: null };
      }
      if (this.maybeSingleRow) {
        return { data: res.rows[0] ?? null, error: null };
      }
      return { data: res.rows, error: null, count: res.rowCount };
    } catch (err: any) {
      return { data: null, error: { message: err?.message || 'Database error' } };
    }
  }

  then<TResult1 = { data: any; error: any; count?: number | null }, TResult2 = never>(
    onfulfilled?: ((value: { data: any; error: any; count?: number | null }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }
}

export const db = {
  from: (table: string) => new NeonQueryBuilder(table),
  query,
  rpc: (_fn: string, _args?: any) => Promise.resolve({ data: null, error: null }),
  storage: {
    getBucket: async () => ({ data: null, error: { message: 'Storage disabled; using Google Drive' } }),
    createBucket: async () => ({ data: null, error: { message: 'Storage disabled; using Google Drive' } }),
    from: () => ({
      createSignedUploadUrl: async () => ({ data: null, error: { message: 'Storage disabled; using Google Drive' } }),
    }),
  },
};
