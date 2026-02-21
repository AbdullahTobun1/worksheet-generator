"use client";

import { useState } from "react";
import jsPDF from "jspdf";

export default function WorksheetGenerator() {
  const [topic, setTopic] = useState("");
  const [grade, setGrade] = useState("5");
  const [type, setType] = useState("mixed");
  const [numQuestions, setNumQuestions] = useState("10");
  const [worksheet, setWorksheet] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!topic.trim()) {
      alert("Please enter a topic.");
      return;
    }

    setLoading(true);
    setWorksheet("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic.trim(),
          grade: parseInt(grade),
          type,
          numQuestions: parseInt(numQuestions),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to generate worksheet");
      }

      setWorksheet(data.worksheet);
    } catch (err: any) {
      console.error(err);
      alert("Error: " + (err.message || "Unable to generate worksheet"));
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    if (!worksheet) return;

    const doc = new jsPDF();
    const margin = 15;
    const maxWidth = 180; // A4 width ~210mm → minus margins

    // Split text into lines that fit
    const lines = doc.splitTextToSize(worksheet, maxWidth);
    let y = 20;

    doc.setFontSize(12);
    doc.text("AI-Generated Worksheet", margin, y);
    y += 10;

    for (const line of lines) {
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, margin, y);
      y += 7;
    }

    doc.save(`${topic.replace(/\s+/g, "-")}-worksheet.pdf`);
  };

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-md p-6">
        <h1 className="text-2xl font-bold text-purple-700 mb-6 text-center">
          AI Worksheet Generator 📝
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="topic" className="block text-sm font-medium text-black mb-1">
              Topic
            </label>
            <input
              id="topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full p-2 border rounded text-black"
              placeholder="e.g. Fractions, Photosynthesis, World War II"
              required
            />
          </div>

          <div>
            <label htmlFor="grade" className="block text-sm font-medium text-black mb-1">
              Grade Level
            </label>
            <select
              id="grade"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="w-full p-2 border rounded text-black"
            >
              {[1, 2, 3, 4, 5, 6].map((g) => (
                <option key={g} value={g}>
                  Grade {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="type" className="block text-sm font-medium text-black mb-1">
              Question Type
            </label>
            <select
              id="type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full p-2 border rounded text-black"
            >
              <option value="mixed">Mixed</option>
              <option value="multiple choice">Multiple Choice</option>
              <option value="fill-in-the-blank">Fill-in-the-Blank</option>
              <option value="short answer">Short Answer</option>
              <option value="word problems">Word Problems</option>
            </select>
          </div>

          <div>
            <label htmlFor="numQuestions" className="block text-sm font-medium text-black mb-1">
              Number of Questions
            </label>
            <input
              id="numQuestions"
              type="number"
              min="5"
              max="20"
              value={numQuestions}
              onChange={(e) => setNumQuestions(e.target.value)}
              className="w-full p-2 border rounded text-black"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 text-white py-2 rounded-lg font-semibold hover:bg-purple-700 transition"
          >
            {loading ? "Generating..." : "Generate Worksheet"}
          </button>
        </form>

        {worksheet && (
          <div className="mt-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-black">Preview</h2>
              <button
                onClick={downloadPDF}
                className="bg-green-600 text-white px-4 py-1.5 rounded hover:bg-green-700 text-sm font-medium"
              >
                Download PDF
              </button>
            </div>
            <div
              className="bg-gray-100 p-4 rounded-lg max-h-96 overflow-y-auto font-sans text-black whitespace-pre-wrap"
              style={{ fontSize: "14px", lineHeight: 1.5 }}
            >
              {worksheet}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}