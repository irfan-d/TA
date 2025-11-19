const CSV_PATH = new URL(
  "../data/Students Performance Dataset.csv",
  import.meta.url
).pathname;

function parseCSV(text) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  if (lines.length === 0) return { headers: [], rows: [] };
  const headerLine = lines.shift();
  const headers = parseCSVLine(headerLine);
  const rows = [];
  for (const line of lines) {
    if (line.trim() === "") continue;
    const cols = parseCSVLine(line);
    const obj = {};
    for (let i = 0; i < headers.length; i++) obj[headers[i]] = cols[i] ?? "";
    rows.push(obj);
  }
  return { headers, rows };
}

function parseCSVLine(line) {
  const res = [];
  let cur = "";
  let inQuote = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuote && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuote = !inQuote;
      }
    } else if (ch === "," && !inQuote) {
      res.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  res.push(cur);
  return res;
}

function stringifyCSV(headers, rows) {
  const esc = (v) => {
    if (v === null || v === undefined) return "";
    const s = String(v);
    if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  };
  const lines = [headers.map(esc).join(",")];
  for (const r of rows)
    lines.push(headers.map((h) => esc(r[h] ?? "")).join(","));
  return lines.join("\r\n");
}

async function readCSV() {
  const text = await Deno.readTextFile(CSV_PATH);
  return parseCSV(text);
}

async function writeCSV(headers, rows) {
  const txt = stringifyCSV(headers, rows);
  await Deno.writeTextFile(CSV_PATH, txt);
}

export const getStudents = async (ctx) => {
  try {
    const { rows } = await readCSV();
    ctx.response.status = 200;
    ctx.response.body = rows;
  } catch (err) {
    ctx.response.status = 500;
    ctx.response.body = { error: err.message };
  }
};

export const getStudentsByName = async (ctx) => {
  try {
    const { name } = ctx.params;
    const { rows } = await readCSV();
    const found = rows.filter((r) =>
      String(r["Student_Names"] || "")
        .toLowerCase()
        .includes(String(name).toLowerCase())
    );
    if (!found || found.length === 0) {
      ctx.response.status = 404;
      ctx.response.body = { message: "Student not found" };
      return;
    }
    ctx.response.status = 200;
    ctx.response.body = found;
  } catch (err) {
    ctx.response.status = 500;
    ctx.response.body = { error: err.message };
  }
};

export const postStudents = async (ctx) => {
  try {
    const body = await ctx.request.body({ type: "json" }).value;
    const { headers, rows } = await readCSV();
    const newRow = {};
    for (const h of headers) newRow[h] = body[h] ?? "";
    rows.push(newRow);
    await writeCSV(headers, rows);
    ctx.response.status = 201;
    ctx.response.body = { message: "Data berhasil ditambah", data: newRow };
  } catch (err) {
    ctx.response.status = 500;
    ctx.response.body = { error: err.message };
  }
};

export const putStudents = async (ctx) => {
  try {
    const { name } = ctx.params;
    const updates = await ctx.request.body({ type: "json" }).value;
    const { headers, rows } = await readCSV();
    let updated = null;
    for (let i = 0; i < rows.length; i++) {
      if (
        String(rows[i]["Student_Names"] || "").toLowerCase() ===
        String(name).toLowerCase()
      ) {
        rows[i] = { ...rows[i], ...updates };
        updated = rows[i];
        break;
      }
    }
    if (!updated) {
      ctx.response.status = 404;
      ctx.response.body = { message: "Student not found" };
      return;
    }
    await writeCSV(headers, rows);
    ctx.response.status = 200;
    ctx.response.body = { message: "Data berhasil diupdate", data: updated };
  } catch (err) {
    ctx.response.status = 500;
    ctx.response.body = { error: err.message };
  }
};

export const deleteStudents = async (ctx) => {
  try {
    const { name } = ctx.params;
    const { headers, rows } = await readCSV();
    const idx = rows.findIndex(
      (r) =>
        String(r["Student_Names"] || "").toLowerCase() ===
        String(name).toLowerCase()
    );
    if (idx === -1) {
      ctx.response.status = 404;
      ctx.response.body = { message: "Student not found" };
      return;
    }
    const removed = rows.splice(idx, 1)[0];
    await writeCSV(headers, rows);
    ctx.response.status = 200;
    ctx.response.body = { message: "Data berhasil dihapus", data: removed };
  } catch (err) {
    ctx.response.status = 500;
    ctx.response.body = { error: err.message };
  }
};

export const getStaticStudents = async (ctx) => {
  try {
    const { rows } = await readCSV();
    ctx.response.status = 200;
    ctx.response.body = rows;
  } catch (err) {
    ctx.response.status = 500;
    ctx.response.body = { error: err.message };
  }
};
