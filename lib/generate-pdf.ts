"use client"

import jsPDF from "jspdf"
import "jspdf-autotable"
import { SKILL_ITEMS, CULTURE_ITEMS } from "@/types/evaluation"
import { WorkerData, getWorkerStats } from "@/lib/mock-data"

// English labels for evaluation items (jsPDF cannot render Japanese directly)
const ITEM_EN: Record<number, string> = {
  // Skill items
  1: "Customer Service",
  2: "Cash Register",
  3: "Stocking / Display",
  4: "Inventory Mgmt",
  5: "Cleaning",
  6: "Product Knowledge",
  7: "JP Communication",
  8: "Reservation / CRM",
  9: "Teamwork",
  10: "Report / Contact",
  11: "Problem Solving",
  12: "Time Management",
  13: "Safety Management",
  14: "Quality / Hygiene",
  // Culture items
  15: "QUALITY FIRST",
  16: "Challenge Spirit",
  17: "Think & Act",
  18: "Integrity",
  19: "Cooperation",
  20: "Show Gratitude",
  21: "Growth Mindset",
  22: "Rule Compliance",
}

// Simple romanization helper for worker names (katakana names pass through as-is)
function toRomaji(name: string): string {
  // For prototype: return the name as-is since worker names may already be
  // romaji-friendly or the caller can pre-process. In production, use a proper
  // transliteration library.
  return name
}

export async function generateReportPDF(worker: WorkerData): Promise<Blob> {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })
  const stats = getWorkerStats(worker)

  const pageWidth = doc.internal.pageSize.getWidth()
  let y = 20

  // ── Colors ──
  const primaryColor: [number, number, number] = [33, 37, 41]
  const accentColor: [number, number, number] = [59, 130, 246]
  const lightGray: [number, number, number] = [229, 231, 235]

  // ══════════════════════════════════════════════════════════
  // 1. Header
  // ══════════════════════════════════════════════════════════
  doc.setFillColor(...accentColor)
  doc.rect(0, 0, pageWidth, 36, "F")

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(18)
  doc.setFont("helvetica", "bold")
  doc.text("Tokutei Ginou - Evaluation Report", pageWidth / 2, 14, { align: "center" })

  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text("Target Month: 2026-02", pageWidth / 2, 22, { align: "center" })

  // Worker info row
  doc.setFontSize(9)
  const nameText = `Name: ${toRomaji(worker.name)}`
  const companyText = `Company: ${toRomaji(worker.company)}`
  const joinText = `Join Date: ${worker.joinDate}`
  doc.text(nameText, 14, 30)
  doc.text(companyText, 90, 30)
  doc.text(joinText, 160, 30)

  y = 44

  // ══════════════════════════════════════════════════════════
  // 2. Rank Information
  // ══════════════════════════════════════════════════════════
  doc.setTextColor(...primaryColor)
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("Rank Information", 14, y)
  y += 6

  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")

  if (stats.rank) {
    doc.text(`Current Rank: ${stats.rank.rank}`, 14, y)
    y += 5
    if (stats.nextRank) {
      const pointsNeeded = stats.nextRank.min - stats.otherTotal
      doc.text(
        `Next Rank: ${stats.nextRank.rank}  (${pointsNeeded > 0 ? pointsNeeded : 0} pts needed)`,
        14,
        y,
      )
    } else {
      doc.text("Next Rank: MAX RANK achieved", 14, y)
    }
  } else {
    doc.text("Current Rank: N/A (evaluation not completed)", 14, y)
  }
  y += 10

  // ══════════════════════════════════════════════════════════
  // 3. Score Summary Table
  // ══════════════════════════════════════════════════════════
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("Score Summary", 14, y)
  y += 2

  ;(doc as unknown as { autoTable: (opts: Record<string, unknown>) => void }).autoTable({
    startY: y,
    margin: { left: 14, right: 14 },
    head: [["", "Other Eval", "Self Eval"]],
    body: [
      ["Total", String(stats.otherTotal), String(stats.selfTotal)],
      ["Average (/ 22 items)", String(stats.otherAvg), String(stats.selfAvg)],
    ],
    theme: "grid",
    headStyles: {
      fillColor: accentColor,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 9,
    },
    bodyStyles: { fontSize: 9, textColor: primaryColor },
    alternateRowStyles: { fillColor: [245, 247, 250] },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 50 },
      1: { halign: "center", cellWidth: 50 },
      2: { halign: "center", cellWidth: 50 },
    },
  })

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10

  // ══════════════════════════════════════════════════════════
  // 4. Skill Evaluation Table (14 items)
  // ══════════════════════════════════════════════════════════
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("Skill Evaluation", 14, y)
  y += 2

  const skillRows = SKILL_ITEMS.map((item) => {
    const other = worker.otherScores[item.id] ?? "-"
    const self = worker.selfScores[item.id] ?? "-"
    const gap =
      typeof other === "number" && typeof self === "number"
        ? other - self
        : "-"
    return [ITEM_EN[item.id] || item.name, String(other), String(self), String(gap)]
  })

  ;(doc as unknown as { autoTable: (opts: Record<string, unknown>) => void }).autoTable({
    startY: y,
    margin: { left: 14, right: 14 },
    head: [["Item", "Other", "Self", "Gap"]],
    body: skillRows,
    theme: "grid",
    headStyles: {
      fillColor: accentColor,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8,
    },
    bodyStyles: { fontSize: 8, textColor: primaryColor },
    alternateRowStyles: { fillColor: [245, 247, 250] },
    columnStyles: {
      0: { cellWidth: 55 },
      1: { halign: "center", cellWidth: 25 },
      2: { halign: "center", cellWidth: 25 },
      3: { halign: "center", cellWidth: 25 },
    },
  })

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10

  // ══════════════════════════════════════════════════════════
  // 5. Culture Evaluation Table (8 items)
  // ══════════════════════════════════════════════════════════
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("Culture Evaluation", 14, y)
  y += 2

  const cultureRows = CULTURE_ITEMS.map((item) => {
    const other = worker.otherScores[item.id] ?? "-"
    const self = worker.selfScores[item.id] ?? "-"
    const gap =
      typeof other === "number" && typeof self === "number"
        ? other - self
        : "-"
    return [ITEM_EN[item.id] || item.name, String(other), String(self), String(gap)]
  })

  ;(doc as unknown as { autoTable: (opts: Record<string, unknown>) => void }).autoTable({
    startY: y,
    margin: { left: 14, right: 14 },
    head: [["Item", "Other", "Self", "Gap"]],
    body: cultureRows,
    theme: "grid",
    headStyles: {
      fillColor: accentColor,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8,
    },
    bodyStyles: { fontSize: 8, textColor: primaryColor },
    alternateRowStyles: { fillColor: [245, 247, 250] },
    columnStyles: {
      0: { cellWidth: 55 },
      1: { halign: "center", cellWidth: 25 },
      2: { halign: "center", cellWidth: 25 },
      3: { halign: "center", cellWidth: 25 },
    },
  })

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10

  // ══════════════════════════════════════════════════════════
  // 6. Evaluator Comment
  // ══════════════════════════════════════════════════════════
  // Check if we need a new page
  if (y > 250) {
    doc.addPage()
    y = 20
  }

  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("Evaluator Comment", 14, y)
  y += 6

  doc.setFontSize(9)
  doc.setFont("helvetica", "normal")

  if (worker.comment) {
    // Comment is in Japanese; since jsPDF cannot render it, show a placeholder
    // with the evaluator name. In production, embed a JP font or use html2canvas.
    doc.setDrawColor(...lightGray)
    doc.setFillColor(250, 250, 252)
    doc.roundedRect(14, y - 3, pageWidth - 28, 20, 2, 2, "FD")

    doc.text(`By: ${toRomaji(worker.evaluatorName)}`, 18, y + 3)
    doc.setTextColor(120, 120, 120)
    doc.setFontSize(8)
    doc.text(
      "(Comment contains Japanese text - please refer to the web report for full details)",
      18,
      y + 10,
    )
  } else {
    doc.text("No comment provided.", 14, y)
  }

  // ── Footer ──
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(7)
    doc.setTextColor(160, 160, 160)
    doc.text(
      `Tokutei Ginou Evaluation System - Page ${i} / ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: "center" },
    )
  }

  // Return as Blob
  return doc.output("blob")
}
