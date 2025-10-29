import React, { useState } from "react";
import { DashboardLayout } from "../../components/Layout/DashboardLayout";
import { Upload, CheckCircle2, AlertTriangle, Sparkles } from "lucide-react";

// Simple spinner component
const Spinner = () => (
  <div className="flex justify-center items-center py-8">
    <svg
      className="animate-spin h-8 w-8 text-blue-600"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      ></circle>
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      ></path>
    </svg>
  </div>
);

type AnalysisResult = {
  strengths: string[];
  improvements: string[];
  ats_score_estimate: number;
  summary: string;
};

export const ResumeBuilder: React.FC = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const analyzeFile = async (file: File) => {
    setError("");
    setResult(null);
    setIsAnalyzing(true);
    try {
      if (
        file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")
      ) {
        throw new Error("Please upload a valid PDF file.");
      }
      setFileName(file.name);
      // Convert to base64 (strip data URL prefix)
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const res = reader.result as string;
          const b64 = res.includes(",") ? res.split(",")[1] : res;
          resolve(b64);
        };
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(file);
      });

      const resp = await fetch(
        "https://3zbgaxjkni.execute-api.eu-north-1.amazonaws.com/analyze",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ fileData: base64 }),
        }
      );
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.message || "Failed to analyze resume.");
      }
      setResult({
        strengths: data.strengths || [],
        improvements: data.improvements || [],
        ats_score_estimate: Number(data.ats_score_estimate) || 0,
        summary: data.summary || "",
      });
    } catch (e: any) {
      setError(e.message || "Unexpected error while analyzing resume.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Resume Analyzer
            </h1>
            <p className="text-gray-600 mt-2">
              Upload your PDF resume and get strengths, improvements, and an ATS
              score.
            </p>
          </div>
        </div>

        {/* Uploader and Results */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
              <input
                type="file"
                id="resume-upload"
                className="hidden"
                accept="application/pdf,.pdf"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) analyzeFile(f);
                }}
                disabled={isAnalyzing}
              />
              <label
                htmlFor="resume-upload"
                className={`cursor-pointer ${
                  isAnalyzing ? "opacity-50 pointer-events-none" : ""
                }`}
              >
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-700 font-medium mb-1">
                  Click to upload your PDF resume
                </p>
                <p className="text-sm text-gray-500">
                  Only .pdf files are supported
                </p>
                {fileName && (
                  <p className="mt-2 text-sm text-gray-600">
                    Selected: {fileName}
                  </p>
                )}
              </label>
            </div>

            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}
          </div>

          {/* Loading State */}
          {isAnalyzing && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col items-center justify-center min-h-[200px]">
              <Spinner />
              <div className="mt-4 text-blue-700 font-medium">
                Analyzing your resume with AI...
              </div>
            </div>
          )}

          {/* Results */}
          {!isAnalyzing && result && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Summary */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 lg:col-span-3">
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-yellow-600" /> Summary
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  {result.summary}
                </p>
              </div>

              {/* ATS Score */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  ATS Score
                </h3>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-gray-600 text-sm">Estimated Match</span>
                  <span className="font-semibold text-gray-900">
                    {result.ats_score_estimate}%
                  </span>
                </div>
                <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                  <div
                    className="h-3 bg-blue-600 rounded-full"
                    style={{
                      width: `${Math.min(
                        Math.max(result.ats_score_estimate, 0),
                        100
                      )}%`,
                    }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Higher is better for ATS compatibility.
                </p>
              </div>

              {/* Strengths */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 lg:col-span-2">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  Strengths
                </h3>
                {result.strengths?.length ? (
                  <ul className="space-y-2">
                    {result.strengths.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5" />
                        <span className="text-gray-700">{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 text-sm">
                    No strengths detected.
                  </p>
                )}
              </div>

              {/* Improvements */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 lg:col-span-3">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  Improvements
                </h3>
                {result.improvements?.length ? (
                  <ul className="space-y-2">
                    {result.improvements.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
                        <span className="text-gray-700">{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 text-sm">
                    No improvement suggestions.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};
