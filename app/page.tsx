"use client";
import "./globals.css";
import React, { useState } from "react";
import { Check, Copy, Code, Database, BarChart3, Users, Award } from "lucide-react";

export default function FaymDashboard() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const sqlQ1 = `WITH RankedDebitTransactions AS (
    SELECT 
        \`User Id\`,
        \`Transaction Amt\`,
        \`Txn_id\`,
        DENSE_RANK() OVER (ORDER BY \`Transaction Amt\` DESC) AS debit_rank
    FROM transactions
    WHERE LOWER(\`Narration\`) = 'imps' 
      AND LOWER(\`Transaction Type\`) = 'debit'
)
SELECT \`User Id\`, \`Transaction Amt\`, \`Txn_id\`
FROM RankedDebitTransactions
WHERE debit_rank = 7;`;

  const sqlQ2 = `SELECT 
    UPPER(TRIM(Narration)) AS transaction_category,
    COUNT(Txn_id) AS total_transactions,
    SUM(CASE WHEN LOWER(TRIM(\`Transaction Type\`)) = 'debit' THEN 1 ELSE 0 END) AS debit_count,
    SUM(CASE WHEN LOWER(TRIM(\`Transaction Type\`)) = 'credit' THEN 1 ELSE 0 END) AS credit_count,
    SUM(\`Transaction Amt\`) AS total_amount
FROM transactions
WHERE UPPER(TRIM(Narration)) IN ('UPI', 'IMPS', 'RTGS', 'NEFT')
GROUP BY UPPER(TRIM(Narration))
ORDER BY total_transactions DESC;`;

  const sqlQ5 = `WITH UserNetAmounts AS (
    SELECT 
        \`User Id\` AS user_id,
        SUM(CASE WHEN LOWER(TRIM(\`Transaction Type\`)) = 'debit' THEN \`Transaction Amt\` ELSE 0 END) -
        SUM(CASE WHEN LOWER(TRIM(\`Transaction Type\`)) = 'credit' THEN \`Transaction Amt\` ELSE 0 END) AS net_amount
    FROM transactions
    GROUP BY \`User Id\`
),
RankedPercentiles AS (
    SELECT 
        user_id,
        net_amount,
        PERCENT_RANK() OVER (ORDER BY net_amount DESC) AS pct_rank
    FROM UserNetAmounts
)
SELECT user_id, net_amount
FROM RankedPercentiles
WHERE pct_rank <= 0.10;`;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 md:p-10 border-t-4 border-indigo-500">
      <div className="max-w-6xl mx-auto space-y-10">
        
        {/* HEADER SECTION */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-6 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-indigo-500/10 text-indigo-400 text-xs font-semibold px-2.5 py-1 rounded-full border border-indigo-500/20">
                Product & Data Analytics Submission
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              Faym Product Analytics Dashboard
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Data Insights, SQL Logic Optimization, Statistical Distribution & Cohort Modeling
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="https://github.com/Arya0807-D/faym_pm_analytics"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition"
            >
              <Code size={16} /> GitHub Repo
            </a>
          </div>
        </header>

        {/* EXECUTIVE SUMMARY CARDS */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2 text-slate-200">
            <Award className="text-indigo-400" size={20} /> Executive Summary & PM Highlights
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl space-y-2">
              <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">01. SQL & Query Performance</span>
              <h3 className="font-bold text-lg text-white">Dense Ranking & Windowing</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Utilized <code className="bg-slate-800 px-1 py-0.5 rounded text-indigo-300">DENSE_RANK()</code> to ensure precise tie-breaking for IMPS transaction outliers and automated percentile distribution analysis.
              </p>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl space-y-2">
              <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">02. Data Distribution</span>
              <h3 className="font-bold text-lg text-white">Uniform Load Distribution</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Load credit amounts span evenly between ₹108 and ₹9,950 with <b>zero statistical outliers</b> (IQR ₹5,376, Mean ≈ Median ≈ ₹5,200).
              </p>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl space-y-2">
              <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">03. Growth & Retention</span>
              <h3 className="font-bold text-lg text-white">High Cohort Stickiness</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                2020-01 acquired 100% of the active user base, retaining 90%–100% activity month-over-month through July 2020.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 1: SQL SOLUTIONS */}
        <section className="space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2 text-slate-200">
            <Database className="text-indigo-400" size={20} /> Section 1: SQL Analytics & Data Logic
          </h2>

          {/* Q1 */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-slate-200">Q1: 7th Highest Debit Amount Through IMPS</h3>
                <p className="text-xs text-slate-400 mt-0.5">Ranks transactions using DENSE_RANK to handle ties accurately.</p>
              </div>
              <button
                onClick={() => handleCopy("q1", sqlQ1)}
                className="flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded border border-slate-700 transition"
              >
                {copiedId === "q1" ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                {copiedId === "q1" ? "Copied!" : "Copy SQL"}
              </button>
            </div>
            <pre className="bg-slate-950 p-4 rounded-lg text-xs font-mono text-indigo-300 overflow-x-auto border border-slate-800/80">
              <code>{sqlQ1}</code>
            </pre>
          </div>

          {/* Q2 */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-slate-200">Q2: Category-Wise Transaction Count (UPI, IMPS, RTGS, NEFT)</h3>
                <p className="text-xs text-slate-400 mt-0.5">Aggregates transaction volumes and breakdowns across core payment rails.</p>
              </div>
              <button
                onClick={() => handleCopy("q2", sqlQ2)}
                className="flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded border border-slate-700 transition"
              >
                {copiedId === "q2" ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                {copiedId === "q2" ? "Copied!" : "Copy SQL"}
              </button>
            </div>
            <pre className="bg-slate-950 p-4 rounded-lg text-xs font-mono text-indigo-300 overflow-x-auto border border-slate-800/80">
              <code>{sqlQ2}</code>
            </pre>
          </div>

          {/* Q5 */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-slate-200">Q5: Top 10 Percentile Users by Net Amount (Debit - Credit)</h3>
                <p className="text-xs text-slate-400 mt-0.5">Calculates user-level net expenditure and flags high-value spenders via PERCENT_RANK.</p>
              </div>
              <button
                onClick={() => handleCopy("q5", sqlQ5)}
                className="flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded border border-slate-700 transition"
              >
                {copiedId === "q5" ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                {copiedId === "q5" ? "Copied!" : "Copy SQL"}
              </button>
            </div>
            <pre className="bg-slate-950 p-4 rounded-lg text-xs font-mono text-indigo-300 overflow-x-auto border border-slate-800/80">
              <code>{sqlQ5}</code>
            </pre>
          </div>
        </section>

        {/* SECTION 2: STATISTICAL SUMMARY */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2 text-slate-200">
            <BarChart3 className="text-indigo-400" size={20} /> Section 2: Statistical Distribution Analysis (Q3)
          </h2>
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-slate-200">Load Amount (Credit) Summary Metrics</h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-xs text-slate-500 block">Total Count (N)</span>
                  <span className="font-mono text-base text-slate-200">165</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-xs text-slate-500 block">Mean (&mu;)</span>
                  <span className="font-mono text-base text-slate-200">₹5,178.42</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-xs text-slate-500 block">Median (Q2)</span>
                  <span className="font-mono text-base text-slate-200">₹5,354.00</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-xs text-slate-500 block">Std. Deviation (&sigma;)</span>
                  <span className="font-mono text-base text-slate-200">₹2,946.18</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-xs text-slate-500 block">IQR (Q3 - Q1)</span>
                  <span className="font-mono text-base text-slate-200">₹5,376.00</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-xs text-slate-500 block">Outliers Count</span>
                  <span className="font-mono text-base text-emerald-400">0 Outliers</span>
                </div>
              </div>
            </div>

            {/* BOX PLOT VISUAL REPRESENTATION */}
            <div className="space-y-4 flex flex-col justify-center">
              <h3 className="text-base font-semibold text-slate-200">Box Plot Quartile Bounds</h3>
              <div className="bg-slate-950 p-5 rounded-lg border border-slate-800 space-y-4">
                <div className="relative pt-6 pb-2">
                  <div className="h-2 bg-slate-800 rounded-full w-full relative">
                    {/* Whisker Line */}
                    <div className="absolute top-0 bottom-0 bg-indigo-500/40" style={{ left: "1%", right: "0.5%" }}></div>
                    {/* Box */}
                    <div className="absolute -top-3 h-8 bg-indigo-600/30 border-2 border-indigo-400 rounded" style={{ left: "24%", width: "54%" }}></div>
                    {/* Median Line */}
                    <div className="absolute -top-3 h-8 w-1 bg-amber-400" style={{ left: "53%" }}></div>
                  </div>
                </div>
                <div className="flex justify-between text-xs text-slate-400 font-mono">
                  <span>Min: ₹108</span>
                  <span>Q1: ₹2,458</span>
                  <span className="text-amber-400 font-bold">Med: ₹5,354</span>
                  <span>Q3: ₹7,834</span>
                  <span>Max: ₹9,950</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed pt-2 border-t border-slate-900">
                  <b>PM Insight:</b> The continuous uniform distribution indicates uniform consumer loading habits without extreme heavy-tail spending.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: COHORT ANALYSIS */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2 text-slate-200">
            <Users className="text-indigo-400" size={20} /> Section 3: Active User Cohort Matrix (Q4)
          </h2>
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-6 space-y-4 overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-300">
              <thead className="text-xs text-slate-400 uppercase bg-slate-950/80 border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Cohort Month</th>
                  <th className="py-3 px-4">Size</th>
                  <th className="py-3 px-4">2020-01</th>
                  <th className="py-3 px-4">2020-02</th>
                  <th className="py-3 px-4">2020-03</th>
                  <th className="py-3 px-4">2020-04</th>
                  <th className="py-3 px-4">2020-05</th>
                  <th className="py-3 px-4">2020-06</th>
                  <th className="py-3 px-4">2020-07</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 font-mono text-xs">
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-100">2020-01</td>
                  <td className="py-3 px-4 text-indigo-400 font-bold">10 Users</td>
                  <td className="py-3 px-4 bg-emerald-500/20 text-emerald-300 text-center font-bold">100% (10)</td>
                  <td className="py-3 px-4 bg-emerald-500/20 text-emerald-300 text-center">100% (10)</td>
                  <td className="py-3 px-4 bg-emerald-500/20 text-emerald-300 text-center">100% (10)</td>
                  <td className="py-3 px-4 bg-emerald-500/20 text-emerald-300 text-center">100% (10)</td>
                  <td className="py-3 px-4 bg-emerald-500/20 text-emerald-300 text-center">100% (10)</td>
                  <td className="py-3 px-4 bg-emerald-500/10 text-emerald-400 text-center">90% (9)</td>
                  <td className="py-3 px-4 bg-emerald-500/20 text-emerald-300 text-center">100% (10)</td>
                </tr>
              </tbody>
            </table>
            <div className="p-4 bg-slate-950 rounded-lg border border-slate-800 text-xs text-slate-400">
              <span className="text-amber-400 font-semibold">Cohort Retrospective:</span> All active debit users were acquired in Jan 2020. Retention remains near 100% across 7 months, signaling exceptionally strong product retention but zero top-of-funnel acquisition growth during this period.
            </div>
          </div>
        </section>

      </div>
      {/* Section 4: PRD & Product Strategy - Sourcing Return Automation Agent */}
<section className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 shadow-xl mb-12">
  <div className="flex items-center space-x-3 mb-6 border-b border-slate-800 pb-4">
    <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20 text-indigo-400">
      <Code className="w-5 h-5" />
    </div>
    <div>
      <h2 className="text-xl font-bold text-white">Section 4: PRD & Automation Agent Strategy</h2>
      <p className="text-slate-400 text-sm">Browser Automation Agent for Multi-Item Returns (Amazon & Flipkart)</p>
    </div>
  </div>

  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
    {/* Architecture Overview */}
    <div className="bg-slate-950/60 p-5 rounded-lg border border-slate-800">
      <h3 className="text-md font-semibold text-indigo-300 mb-3">1. Execution Workflow & Multi-Item Logic</h3>
      <ul className="text-xs text-slate-300 space-y-2 list-disc pl-4">
        <li><strong>Task Ingestion:</strong> Reads pending items from Excel (Status: <code>To Do</code> / <code>Pending</code>).</li>
        <li><strong>Flow Detection:</strong> Dynamically toggles between Batch Flow (Amazon) and Sequential Flow (Flipkart/Amazon per-SKU micro-flow).</li>
        <li><strong>Line-Item Granularity:</strong> Captures <code>Return ID</code>, <code>Status</code>, and <code>Refund Amount</code> per SKU.</li>
        <li><strong>Write-Back Loop:</strong> Immediately logs execution status, timestamps, and errors per item into Excel.</li>
      </ul>
    </div>

    {/* Bot Avoidance & Edge Cases */}
    <div className="bg-slate-950/60 p-5 rounded-lg border border-slate-800">
      <h3 className="text-md font-semibold text-indigo-300 mb-3">2. Partial-Success & Bot-Detection Mitigations</h3>
      <ul className="text-xs text-slate-300 space-y-2 list-disc pl-4">
        <li><strong>Item Isolation:</strong> Out-of-window or failed SKUs are flagged for human review without halting valid line-item returns in the same order.</li>
        <li><strong>Human Emulation:</strong> Random delays (1.5s–4s), non-linear cursor movements, and organic typing cadence.</li>
        <li><strong>Session Persistence:</strong> Browser fingerprinting rotation, residential proxies, and session cookie reuse to bypass bot flags on Amazon/Flipkart.</li>
      </ul>
    </div>
  </div>

  {/* Excel Schema Table */}
  <div className="bg-slate-950/60 p-4 rounded-lg border border-slate-800">
    <h3 className="text-sm font-semibold text-slate-200 mb-3">Excel Write-Back Data Schema (Line-Item Level)</h3>
    <div className="overflow-x-auto">
      <table className="w-full text-xs text-left text-slate-300">
        <thead className="bg-slate-900 text-slate-400 uppercase text-[10px]">
          <tr>
            <th className="p-2 border-b border-slate-800">Field</th>
            <th className="p-2 border-b border-slate-800">Source</th>
            <th className="p-2 border-b border-slate-800">Description / Logic</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/50">
          <tr><td className="p-2 text-indigo-400">Platform / Order ID / SKU</td><td className="p-2">Input</td><td className="p-2">Pre-filled identifiers to locate order and match item</td></tr>
          <tr><td className="p-2 text-indigo-400">Return ID & Status</td><td className="p-2">Agent Captured</td><td className="p-2">Placed / Failed / Out of window</td></tr>
          <tr><td className="p-2 text-indigo-400">Refund Amount</td><td className="p-2">Agent Captured</td><td className="p-2">Parsed value from platform confirmation screen</td></tr>
          <tr><td className="p-2 text-indigo-400">Task Status & Log</td><td className="p-2">Agent Written</td><td className="p-2">Done / Needs Human Review + Execution Timestamp</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</section>
    </main>
  );
}
