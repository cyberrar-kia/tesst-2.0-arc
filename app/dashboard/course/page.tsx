"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import VideoPlayer from "@/components/VideoPlayer";
import Link from "next/link";

type Lesson = {
  id: string;
  title: string;
  description: string | null;
  storage_path: string;
  order_index: number;
};

type Module = {
  id: string;
  title: string;
  order_index: number;
  lessons: Lesson[];
};

export default function CoursePage() {
  const [modules, setModules] = useState<Module[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [loadingVideo, setLoadingVideo] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [courseTitle, setCourseTitle] = useState("My Course");

  useEffect(() => {
    loadCurriculum();
  }, []);

  async function loadCurriculum() {
    const supabase = createClient();

    const { data: courseData } = await supabase
      .from("course_settings")
      .select("title")
      .single();
    if (courseData) setCourseTitle(courseData.title);

    const { data: modulesData } = await supabase
      .from("modules")
      .select("*")
      .eq("published", true)
      .order("order_index");

    if (!modulesData) {
      setLoading(false);
      return;
    }

    const modulesWithLessons = await Promise.all(
      modulesData.map(async (mod) => {
        const { data: lessons } = await supabase
          .from("videos")
          .select("*")
          .eq("module_id", mod.id)
          .eq("published", true)
          .order("order_index");
        return { ...mod, lessons: lessons || [] };
      })
    );

    setModules(modulesWithLessons);

    // Auto-select first lesson
    const firstLesson = modulesWithLessons[0]?.lessons[0];
    if (firstLesson) {
      await selectLesson(firstLesson);
      setExpandedModules(new Set([modulesWithLessons[0].id]));
    }

    setLoading(false);
  }

  async function selectLesson(lesson: Lesson) {
    if (lesson.storage_path === "placeholder") return;
    setSelectedLesson(lesson);
    setVideoUrl("");
    setLoadingVideo(true);
    const res = await fetch(
      `/api/videos/signed-url?path=${encodeURIComponent(lesson.storage_path)}`
    );
    const data = await res.json();
    if (data.url) setVideoUrl(data.url);
    setLoadingVideo(false);
  }

  function toggleModule(moduleId: string) {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      next.has(moduleId) ? next.delete(moduleId) : next.add(moduleId);
      return next;
    });
  }

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "#080810" }}
      >
        <div
          className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: "#7C6EF0", borderTopColor: "transparent" }}
        />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#080810", color: "#F0EEF8" }}
    >
      {/* Header */}
      <header
        className="border-b px-6 py-4 flex items-center justify-between shrink-0 z-10"
        style={{ borderColor: "#1A1A2E", background: "#080810" }}
      >
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="text-sm transition-colors flex items-center gap-2"
            style={{ color: "#8B87A8" }}
          >
            ← Dashboard
          </Link>
          <span style={{ color: "#1A1A2E" }}>|</span>
          <span
            className="font-black text-lg tracking-tight"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            JOSHUA<span style={{ color: "#7C6EF0" }}>-AI</span>
          </span>
        </div>
        <a
          href="/auth/signout"
          className="text-xs transition-colors"
          style={{ color: "#4A4668" }}
        >
          Log out
        </a>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Main video area */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-10">
          {selectedLesson ? (
            <>
              {loadingVideo ? (
                <div
                  className="w-full rounded-2xl flex items-center justify-center"
                  style={{
                    aspectRatio: "16/9",
                    background: "#0E0E1A",
                    border: "1px solid #1A1A2E",
                  }}
                >
                  <div
                    className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
                    style={{
                      borderColor: "#7C6EF0",
                      borderTopColor: "transparent",
                    }}
                  />
                </div>
              ) : videoUrl ? (
                <VideoPlayer url={videoUrl} />
              ) : (
                <div
                  className="w-full rounded-2xl flex items-center justify-center"
                  style={{
                    aspectRatio: "16/9",
                    background: "#0E0E1A",
                    border: "1px solid #1A1A2E",
                  }}
                >
                  <p className="text-sm" style={{ color: "#8B87A8" }}>
                    Video not available yet.
                  </p>
                </div>
              )}
              <div className="mt-6 max-w-3xl">
                <h1
                  className="text-2xl font-black mb-2"
                  style={{ fontFamily: "Syne, sans-serif", color: "#F0EEF8" }}
                >
                  {selectedLesson.title}
                </h1>
                {selectedLesson.description && (
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "#8B87A8" }}
                  >
                    {selectedLesson.description}
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full min-h-[50vh]">
              <div className="text-center">
                <span className="text-6xl mb-4 block">🎬</span>
                <p style={{ color: "#8B87A8" }}>
                  Select a lesson from the sidebar to begin.
                </p>
              </div>
            </div>
          )}
        </main>

        {/* Sidebar */}
        <aside
          className="w-72 xl:w-80 border-l overflow-y-auto shrink-0"
          style={{
            borderColor: "#1A1A2E",
            background: "#0A0A14",
          }}
        >
          <div
            className="px-5 py-4 border-b"
            style={{ borderColor: "#1A1A2E" }}
          >
            <h2
              className="text-xs font-semibold uppercase tracking-widest"
              style={{ color: "#8B87A8" }}
            >
              {courseTitle}
            </h2>
          </div>

          {modules.length === 0 ? (
            <p
              className="px-5 py-8 text-sm text-center"
              style={{ color: "#4A4668" }}
            >
              No content available yet.
            </p>
          ) : (
            modules.map((mod) => (
              <div key={mod.id}>
                {/* Module header */}
                <button
                  onClick={() => toggleModule(mod.id)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left transition-colors border-b"
                  style={{
                    borderColor: "#1A1A2E",
                    color: "#F0EEF8",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#0E0E1A";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                  }}
                >
                  <span
                    className="font-semibold text-sm"
                    style={{ fontFamily: "Syne, sans-serif" }}
                  >
                    {mod.title}
                  </span>
                  <span
                    className="text-xs"
                    style={{ color: "#4A4668" }}
                  >
                    {expandedModules.has(mod.id) ? "▲" : "▼"}
                  </span>
                </button>

                {/* Lessons */}
                {expandedModules.has(mod.id) && (
                  <div>
                    {mod.lessons.length === 0 ? (
                      <p
                        className="px-6 py-3 text-xs italic"
                        style={{ color: "#4A4668" }}
                      >
                        No lessons yet
                      </p>
                    ) : (
                      mod.lessons.map((lesson, idx) => {
                        const isActive = selectedLesson?.id === lesson.id;
                        return (
                          <button
                            key={lesson.id}
                            onClick={() => selectLesson(lesson)}
                            className="w-full flex items-center gap-3 px-5 py-3 text-left transition-all border-b"
                            style={{
                              borderColor: "rgba(26,26,46,0.5)",
                              background: isActive
                                ? "rgba(124,110,240,0.08)"
                                : "transparent",
                              borderLeft: isActive
                                ? "2px solid #7C6EF0"
                                : "2px solid transparent",
                            }}
                          >
                            <span
                              className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                              style={{
                                background: isActive
                                  ? "#7C6EF0"
                                  : "#1A1A2E",
                                color: isActive ? "white" : "#4A4668",
                              }}
                            >
                              {idx + 1}
                            </span>
                            <span
                              className="text-sm"
                              style={{
                                color: isActive ? "#F0EEF8" : "#8B87A8",
                                fontWeight: isActive ? "500" : "400",
                              }}
                            >
                              {lesson.title}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </aside>
      </div>
    </div>
  );
}
