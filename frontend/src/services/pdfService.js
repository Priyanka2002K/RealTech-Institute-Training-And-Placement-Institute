/* Builds a real, valid PDF in the browser (no library needed).
   The Assignments page uses entry.fileUrl when your backend provides
   the uploaded file. Until then this PDF shows the submission record
   for the selected student and assignment. */

const clean = (s) =>
  String(s ?? "")
    .replace(/[^\x20-\x7E]/g, "?")
    .replace(/[\\()]/g, (m) => `\\${m}`);

const wrap = (text, max = 82) => {
  const words = String(text ?? "").split(/\s+/);
  const lines = [];
  let line = "";
  words.forEach((w) => {
    if ((line + " " + w).trim().length > max) {
      lines.push(line);
      line = w;
    } else {
      line = (line + " " + w).trim();
    }
  });
  if (line) lines.push(line);
  return lines;
};

export const slugName = (s) =>
  String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const submissionFileName = (assignment, entry) =>
  `${assignment.id}-${slugName(entry.name)}.pdf`;

const formatDate = (iso) =>
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Not recorded";

export function buildSubmissionPdf({ assignment, entry }) {
  const rows = [
    ["Student", entry.name],
    ["Assignment", `${assignment.title} (${assignment.id})`],
    ["Course / Batch", `${assignment.course} - ${assignment.batch}`],
    ["Submitted on", formatDate(entry.submittedOn)],
    ["Due date", formatDate(assignment.dueDate)],
    ["Status", entry.status],
    ["Maximum marks", String(assignment.maxMarks)],
    ["File", submissionFileName(assignment, entry)],
  ];

  let y = 780;
  const ops = [];
  const text = (font, size, value, x = 56) => {
    ops.push(`BT /${font} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${clean(value)}) Tj ET`);
    y -= size + 10;
  };

  text("F2", 22, "Real Tech Institute - Assignment Submission");
  y -= 14;
  rows.forEach(([label, value]) => {
    ops.push(`BT /F2 12 Tf 1 0 0 1 56 ${y} Tm (${clean(label)}) Tj ET`);
    ops.push(`BT /F1 12 Tf 1 0 0 1 190 ${y} Tm (${clean(value)}) Tj ET`);
    y -= 22;
  });
  y -= 12;
  text("F2", 13, "Instructions");
  wrap(assignment.description || "No instructions were added.").forEach((l) => text("F1", 12, l));
  y -= 24;
  wrap(
    "Preview generated from the stored submission record. When the backend returns the uploaded file (fileUrl), that file is shown here instead.",
    95
  ).forEach((l) => text("F1", 9, l));

  const stream = ops.join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 5 0 R /Resources << /Font << /F1 4 0 R /F2 6 0 R >> >> >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [];
  objects.forEach((body, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;

  return new Blob([pdf], { type: "application/pdf" });
}