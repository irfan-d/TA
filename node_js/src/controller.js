import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CSV_PATH = path.join(
  __dirname,
  "..",
  "data",
  "Students Performance Dataset.csv"
);

function parseCSV(text) {
  const rows = [];
  const _i = 0;
  const _len = text.length;
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  if (lines.length === 0) return rows;
  const headerLine = lines.shift();
  const headers = parseCSVLine(headerLine);
  for (const line of lines) {
    if (line.trim() === "") continue;
    const cols = parseCSVLine(line);
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = cols[j] ?? "";
    }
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
    if (/[",\n]/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  };
  const lines = [];
  lines.push(headers.map(esc).join(","));
  for (const r of rows) {
    lines.push(headers.map((h) => esc(r[h] ?? "")).join(","));
  }
  return lines.join("\r\n");
}

function readCSV() {
  const text = fs.readFileSync(CSV_PATH, { encoding: "utf8" });
  return parseCSV(text);
}

function writeCSV(headers, rows) {
  const txt = stringifyCSV(headers, rows);
  fs.writeFileSync(CSV_PATH, txt, { encoding: "utf8" });
}

export const getStudents = (_req, res) => {
  try {
    const { rows } = readCSV();
    res.status(200).json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getStudentsByName = (req, res) => {
  try {
    const { name } = req.params;
    const { rows } = readCSV();
    const found = rows.filter((r) =>
      String(r["Student_Names"] || "")
        .toLowerCase()
        .includes(String(name).toLowerCase())
    );
    if (!found || found.length === 0)
      return res.status(404).json({ message: "Student not Found" });
    res.status(200).json(found);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const postStudents = (req, res) => {
  try {
    const body = req.body || {};
    const { headers, rows } = readCSV();
    const newRow = {};
    for (const h of headers) newRow[h] = body[h] ?? "";
    rows.push(newRow);
    writeCSV(headers, rows);
    res.status(201).json({ message: "Data berhasil ditambah", data: newRow });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const putStudents = (req, res) => {
  try {
    const { name } = req.params;
    const updates = req.body || {};
    const { headers, rows } = readCSV();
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
    if (!updated)
      return res.status(404).json({ message: "Students not found" });
    writeCSV(headers, rows);
    return res
      .status(200)
      .json({ message: "Data berhasil diupdate", data: updated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteStudents = (req, res) => {
  try {
    const { name } = req.params;
    const { headers, rows } = readCSV();
    const idx = rows.findIndex(
      (r) =>
        String(r["Student_Names"] || "").toLowerCase() ===
        String(name).toLowerCase()
    );
    if (idx === -1)
      return res.status(404).json({ message: "Student not found" });
    const removed = rows.splice(idx, 1)[0];
    writeCSV(headers, rows);
    return res
      .status(200)
      .json({ message: "Data berhasil dihapus", data: removed });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getStaticStudents = (_req, res) => {
  try {
    const { rows } = readCSV();
    res.status(200).json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
