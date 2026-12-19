
"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const SAMPLE_JD = `We are looking for a Python AI Developer.

Requirements:
- Strong knowledge of Python programming.
- Experience with FastAPI and REST APIs.
- Knowledge of SQL and database concepts.
- Understanding of Generative AI and Large Language Models.
- Experience integrating AI APIs such as Google Gemini or OpenAI.
- Knowledge of prompt engineering and RAG concepts.
- Good problem-solving and communication skills.`;

export default function Home() {
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // Analyze job description using FastAPI and Gemini
  async function handleAnalyze() {
    if (jobDescription.trim().length < 30) {
      setError("Please enter a job description with at least 30 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setAnalysis("");
    setCopied(false);

    try {
      // Get backend URL and remove trailing slashes
      const API_URL = (
        process.env.NEXT_PUBLIC_API_URL ||
        "http://127.0.0.1:8000"
      ).replace(/\/+$/, "");

      // Send job description to FastAPI backend
      const response = await fetch(`${API_URL}/analyze-job`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          job_description: jobDescription.trim(),
        }),
      });

      // Read API response
      const data = await response.json();

      // Handle API errors
      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to analyze the job description."
        );
      }

      // Validate AI response
      if (!data.ai_analysis) {
        throw new Error("The AI returned an empty analysis. Please try again.");
      }

      // Display AI-generated report
      setAnalysis(data.ai_analysis);

    } catch (err) {
      console.error("Job Analysis Error:", err);

      setError(
        err.message || "Unable to connect to the backend. Please try again."
      );

    } finally {
      setLoading(false);
    }
  }

  // Copy generated AI report
  async function handleCopyReport() {
    if (!analysis) {
      setError("No report available to copy.");
      return;
    }

    try {
      await navigator.clipboard.writeText(analysis);

      setCopied(true);
      setError("");

      setTimeout(() => {
        setCopied(false);
      }, 2000);

    } catch (err) {
      console.error("Copy Report Error:", err);

      setError("Unable to copy the report. Please try again.");
    }
  }

  // Reset report and start a new analysis
  function handleNewAnalysis() {
    setAnalysis("");
    setError("");
    setCopied(false);
    setJobDescription("");
  }

  return (
    <main className="min-h-screen bg-[#080d19] text-white">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">

        {/* Navigation */}
        <nav className="mb-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-xl font-bold">
              I
            </div>

            <span className="text-xl font-bold tracking-tight">
              InterviewPilot
              <span className="text-violet-400"> AI</span>
            </span>
          </div>

          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-300">
            ● AI Engine Ready
          </span>
        </nav>

        {/* Hero Section */}
        <section className="mb-12 text-center">
          <div className="mb-5 inline-flex rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-sm text-violet-300">
            Your personal AI interview coach
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
            Prepare smarter.
            <br />
            <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              Interview better.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-400">
            Paste a job description and let AI identify the skills,
            generate relevant interview questions, and build your
            preparation strategy.
          </p>
        </section>

        {/* Job Description Input */}
        <section className="mx-auto max-w-4xl rounded-2xl border border-slate-700/70 bg-[#111827] p-5 shadow-2xl shadow-black/20 sm:p-8">

          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">
                Analyze a job description
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Paste the complete job description below.
              </p>
            </div>

            <span className="hidden rounded-lg bg-slate-800 px-3 py-2 text-xs text-slate-400 sm:block">
              Powered by Gemini
            </span>
          </div>

          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste your job description here..."
            rows={9}
            className="w-full resize-y rounded-xl border border-slate-700 bg-[#0b1220] p-4 text-sm leading-7 text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              {jobDescription.length} characters
            </span>

            <button
              onClick={() => {
                setJobDescription(SAMPLE_JD);
                setError("");
              }}
              className="text-sm text-violet-400 transition hover:text-violet-300"
            >
              Use sample job description
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-4 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Analyzing your job description...
              </>
            ) : (
              <>✦ Analyze with AI</>
            )}
          </button>
        </section>

        {/* Loading State */}
        {loading && (
          <div className="mx-auto mt-8 max-w-4xl rounded-xl border border-violet-500/20 bg-violet-500/5 p-6 text-center">
            <p className="font-medium text-violet-300">
              Your AI interview coach is working...
            </p>

            <p className="mt-2 text-sm text-slate-400">
              Extracting skills and generating interview questions.
            </p>
          </div>
        )}

        {/* AI Analysis Result */}
        {analysis && (
          <section className="mx-auto mt-12 max-w-4xl">

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-violet-400">
                  YOUR AI REPORT
                </p>

                <h2 className="mt-1 text-2xl font-bold">
                  Interview preparation analysis
                </h2>
              </div>

              <button
                onClick={handleNewAnalysis}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
              >
                New analysis
              </button>
            </div>

            <div className="rounded-2xl border border-slate-700 bg-[#111827] p-5 shadow-xl sm:p-8">

              {/* Report Actions */}
              <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 pb-5">
                <div className="flex items-center gap-2 text-sm text-emerald-400">
                  <span>✓</span>
                  Analysis generated successfully
                </div>

                <button
                  onClick={handleCopyReport}
                  className="rounded-lg border border-violet-500/40 bg-violet-500/10 px-4 py-2 text-sm font-medium text-violet-300 transition hover:bg-violet-500/20"
                >
                  {copied ? "✓ Copied!" : "📋 Copy Report"}
                </button>
              </div>

              {/* Markdown Report */}
              <article
                className="
                  break-words text-sm leading-7 text-slate-300
                  [&_h1]:mb-4 [&_h1]:mt-8 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-white
                  [&_h2]:mb-4 [&_h2]:mt-9 [&_h2]:border-b [&_h2]:border-slate-700 [&_h2]:pb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-violet-300
                  [&_h3]:mb-3 [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-cyan-300
                  [&_p]:my-3
                  [&_ul]:my-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6
                  [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6
                  [&_li]:pl-1
                  [&_strong]:font-semibold [&_strong]:text-white
                  [&_hr]:my-7 [&_hr]:border-slate-700
                  [&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-violet-500 [&_blockquote]:pl-4 [&_blockquote]:text-slate-400
                  [&_table]:my-5 [&_table]:w-full [&_table]:border-collapse
                  [&_th]:border [&_th]:border-slate-700 [&_th]:bg-slate-800 [&_th]:p-3
                  [&_td]:border [&_td]:border-slate-700 [&_td]:p-3
                  [&_code]:rounded [&_code]:bg-slate-800 [&_code]:px-1.5 [&_code]:py-1 [&_code]:text-cyan-300
                "
              >
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {analysis}
                </ReactMarkdown>
              </article>

            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="mt-20 border-t border-slate-800 py-7 text-center text-xs text-slate-500">
          InterviewPilot AI · Built with Next.js, FastAPI, Python & Gemini
        </footer>

      </div>
    </main>
  );
}
