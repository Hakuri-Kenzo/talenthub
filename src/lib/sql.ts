import { rowToDb } from "./collection";

/** Builds an INSERT statement from seed rows so the database and demo data always match. */
export function insertSql(table: string, rows: object[]): string {
  if (!rows.length) return "";
  const quote = (s: string) => `'${s.replace(/'/g, "''")}'`;
  const literal = (value: unknown): string => {
    if (value === null || value === undefined) return "null";
    if (typeof value === "number" || typeof value === "boolean") return String(value);
    if (Array.isArray(value) && value.every((x) => typeof x === "string"))
      return value.length ? `array[${value.map(quote).join(", ")}]` : "'{}'";
    if (typeof value === "object") return `${quote(JSON.stringify(value))}::jsonb`;
    return quote(String(value));
  };
  const records = rows.map(rowToDb);
  const columns = Object.keys(records[0]);
  const values = records.map((r) => `  (${columns.map((c) => literal(r[c])).join(", ")})`).join(",\n");
  return `insert into public.${table} (${columns.join(", ")}) values\n${values}\non conflict (id) do nothing;\n`;
}
