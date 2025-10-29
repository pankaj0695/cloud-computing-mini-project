import React, { useState } from "react";
import { DashboardLayout } from "../../components/Layout/DashboardLayout";
import { Clock, Sparkles, BookOpen, ExternalLink } from "lucide-react";

type RoadmapInputs = {
  interests: string;
  skills: string;
  level: "beginner" | "intermediate" | "advanced";
  goal: string;
  timeframe: string;
};

type RoadmapResponse = {
  inputs: {
    interests: string[];
    skills: string[];
    level: string;
    goal: string;
    timeframe: string;
  };
  title: string;
  description: string;
  skills_to_learn: string[];
  projects: Array<{
    project_id: number;
    title: string;
    idea: string;
    tech_stack: string[];
    tags: string[];
    difficulty: string;
  }>;
  courses: Array<{
    course_id: number;
    title: string;
    provider: string;
    url: string;
    description: string;
    skills: string[];
    level: string;
  }>;
};

export const CareerPath: React.FC = () => {
  const [form, setForm] = useState<RoadmapInputs>({
    interests: "",
    skills: "",
    level: "beginner",
    goal: "",
    timeframe: "12 weeks",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [roadmap, setRoadmap] = useState<RoadmapResponse | null>(null);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setRoadmap(null);
    setLoading(true);
    try {
      const resp = await fetch(
        "https://64m8dnds9d.execute-api.eu-north-1.amazonaws.com/generate-roadmap",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            interests: form.interests,
            skills: form.skills,
            level: form.level,
            goal: form.goal,
            timeframe: form.timeframe,
          }),
        }
      );
      const data = await resp.json();
      if (!resp.ok)
        throw new Error(data?.message || "Failed to generate roadmap.");
      setRoadmap(data as RoadmapResponse);
    } catch (e: any) {
      setError(e.message || "Unexpected error while generating roadmap.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Roadmap Generator
            </h1>
            <p className="text-gray-600 mt-2">
              Tell us your interests, skills and goals. We’ll build a
              personalized learning roadmap.
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <form
            onSubmit={handleGenerate}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            <div className="col-span-1 lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Interests
              </label>
              <input
                type="text"
                name="interests"
                value={form.interests}
                onChange={handleChange}
                placeholder="e.g., Frontend Development (User Interfaces), Mobile App Development"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Comma-separated list or a sentence.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Skills
              </label>
              <input
                type="text"
                name="skills"
                value={form.skills}
                onChange={handleChange}
                placeholder="e.g., javascript, react"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Comma-separated skills.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Level
              </label>
              <select
                name="level"
                value={form.level}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Goal
              </label>
              <input
                type="text"
                name="goal"
                value={form.goal}
                onChange={handleChange}
                placeholder="e.g., secure a junior front-end + mobile developer role"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Timeframe
              </label>
              <input
                type="text"
                name="timeframe"
                value={form.timeframe}
                onChange={handleChange}
                placeholder="e.g., 12 weeks"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div className="lg:col-span-2 flex items-center gap-4">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="h-5 w-5" />
                {loading ? "Generating..." : "Generate Roadmap"}
              </button>
              {error && <span className="text-red-600 text-sm">{error}</span>}
            </div>
          </form>
        </div>

        {/* Results */}
        {roadmap && (
          <div className="space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold mb-2">{roadmap.title}</h2>
                  <p className="text-blue-100 mb-4">{roadmap.description}</p>
                  <div className="flex items-center space-x-6">
                    <div className="flex items-center space-x-2">
                      <Clock className="h-5 w-5" />
                      <span>{roadmap.inputs.timeframe}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Skills to learn */}
            {roadmap.skills_to_learn?.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Skills to Learn
                </h3>
                <div className="flex flex-wrap gap-2">
                  {roadmap.skills_to_learn.map((s, i) => (
                    <span
                      key={i}
                      className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Projects */}
            {roadmap.projects?.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Recommended Projects
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {roadmap.projects.map((p) => (
                    <div
                      key={p.project_id}
                      className="border border-gray-200 rounded-lg p-4"
                    >
                      <h4 className="font-bold text-blue-700 mb-1">
                        {p.title}
                      </h4>
                      <p className="text-gray-700 mb-2">{p.idea}</p>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {p.tech_stack.map((t, idx) => (
                          <span
                            key={idx}
                            className="bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full text-xs"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {p.tags.map((t, idx) => (
                          <span
                            key={idx}
                            className="bg-gray-100 text-gray-800 px-2 py-0.5 rounded-full text-xs"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      <div className="text-xs text-gray-500">
                        Difficulty: {p.difficulty}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Courses */}
            {roadmap.courses?.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <BookOpen className="h-5 w-5" /> Recommended Courses
                  </h3>
                </div>
                <div className="flex flex-col gap-4">
                  {roadmap.courses.map((c) => (
                    <div
                      key={c.course_id}
                      className="border border-gray-200 rounded-lg p-4 flex flex-col md:flex-row md:items-center md:justify-between hover:shadow-md transition"
                    >
                      <div className="flex-1">
                        <h4 className="font-bold text-blue-700 mb-1">
                          {c.title}
                        </h4>
                        <p className="text-gray-700 mb-2">{c.description}</p>
                        <div className="text-sm text-gray-500 mb-1">
                          Provider: {c.provider}
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {c.skills.map((tag, idx) => (
                            <span
                              key={idx}
                              className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-xs font-medium"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="mt-4 md:mt-0 md:ml-6 flex-shrink-0 flex items-center gap-3">
                        <span className="text-xs text-gray-500">
                          Level: {c.level}
                        </span>
                        <a
                          href={c.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium inline-flex items-center gap-2"
                        >
                          <ExternalLink className="h-4 w-4" /> View Course
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
