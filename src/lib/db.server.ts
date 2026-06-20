// Local MySQL/MariaDB connection pool for Plesk VPS (no Docker, no PostgreSQL)
import mysql from "mysql2/promise";
import fs from "node:fs";
import path from "node:path";

// Load and parse .env file to make sure correct DB credentials are used,
// overriding any stale env variables set in Plesk or Passenger.
try {
  const envPath = path.join(process.cwd(), ".env");
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, "utf-8");
    for (const line of envContent.split("\n")) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith("#")) {
        const idx = trimmed.indexOf("=");
        if (idx !== -1) {
          const key = trimmed.slice(0, idx).trim();
          let value = trimmed.slice(idx + 1).trim();
          if (value.startsWith('"') && value.endsWith('"')) {
            value = value.slice(1, -1);
          } else if (value.startsWith("'") && value.endsWith("'")) {
            value = value.slice(1, -1);
          }
          if (key) {
            process.env[key] = value;
          }
        }
      }
    }
  }
} catch (err) {
  // Ignore error
}

let _pool: mysql.Pool | undefined;

export function getPool(): mysql.Pool {
  if (!_pool) {
    const connectionString = process.env.DATABASE_URL;
    if (connectionString) {
      // Clean connection string (e.g. replacing postgresql:// with mysql:// if they copy-paste)
      let cleanedUrl = connectionString;
      if (cleanedUrl.startsWith("postgresql://")) {
        cleanedUrl = cleanedUrl.replace("postgresql://", "mysql://");
      }
      _pool = mysql.createPool({
        uri: cleanedUrl,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
      });
    } else {
      const host = process.env.DB_HOST || "localhost";
      const port = parseInt(process.env.DB_PORT || "3306", 10);
      const user = process.env.DB_USER || "admin_individual";
      const password = process.env.DB_PASSWORD || "individual*Dev5556";
      const database = process.env.DB_NAME || "admin_individual";

      _pool = mysql.createPool({
        host,
        port,
        user,
        password,
        database,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
      });
    }
  }
  return _pool;
}

interface QueryResult {
  rows: any[];
}

/** 
 * Query adapter that dynamically translates PostgreSQL syntax ($1 placeholders, 
 * ::casts, and RETURNING clauses) into MySQL/MariaDB syntax.
 */
export async function query(text: string, params?: (string | number | boolean | null | undefined)[]): Promise<QueryResult> {
  const pool = getPool();
  let formattedText = text;

  // 1. Convert PostgreSQL cast syntax e.g., ::int, ::bigint to nothing
  formattedText = formattedText.replace(/::(int|bigint|text|uuid|jsonb)/g, "");

  // 2. Handle PostgreSQL "RETURNING id" by stripping it and setting a flag
  let returnId = false;
  if (/returning\s+id/i.test(formattedText)) {
    formattedText = formattedText.replace(/returning\s+id/i, "");
    returnId = true;
  }

  // 3. Replace PostgreSQL positional parameters ($1, $2) with MySQL question marks (?)
  formattedText = formattedText.replace(/\$\d+/g, "?");

  // 4. Clean any public schema prefixes in tables (e.g. public.users -> users)
  formattedText = formattedText.replace(/public\./g, "");

  const [result] = await pool.execute(formattedText, params as mysql.ExecuteValues[] | undefined);

  if (returnId) {
    return { rows: [{ id: (result as any).insertId }] };
  }
  if (Array.isArray(result)) {
    return { rows: result };
  }
  return { rows: [] };
}
