"use client";
import { useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";

type Lesson = {
  id: string;
  title: string;
  description: string | null;
  storage_path: string;
  order_index: number;
  published: boolean;
  module_id: string;
};

type Module = {
  id: string;
  title: string;
  description: string | null;
  order_index: number;
  published: boolean;
  lessons: Lesson[];
};

type CourseSettings = {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
};

export default function CurriculumPage() {
  const [course, setCourse] = useState<CourseSettings | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "ok" | "err" } | null>(null);
  const [loading, setLoading] = useState(true);
  const coverInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadData();
  }, []);

  function showToast(msg: string, type: "ok" | "err" = "ok") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }

  async function loadData() {
    const supabase = createClient();

    const { data: courseData } = await supabase
      .from("course_settings")
      .select("*")
      .single();
    setCourse(courseData);

    // Rule 16: thumbnail_url is storage PATH — generate signed URL
    if (courseData?.thumbnail_url) {
      const { data: signed } = await supabase.storage
        .from("course-covers")
        .createSignedUrl(courseData.thumbnail_url, 3600);
      if (signed) setCoverPreview(signed.signedUrl);
    }

    const { data: modulesData } = await supabase
      .from("modules")
      .select("*")
      .order("order_index");

    if (modulesData) {
      const withLessons = await Promise.all(
        modulesData.map(async (mod) => {
          const { data: lessons } = await supabase
            .from("videos")
            .select("*")
            .eq("module_id", mod.id)
            .order("order_index");
          return { ...mod, lessons: lessons || [] };
        })
      );
      setModules(withLessons);
    }

    setLoading(false);
  }

  async function saveCourseSettings() {
    if (!course) return;
    setSaving(true);
    const supabase = createClient();

    if (coverFile) {
      const ext = coverFile.name.split(".").pop();
      const path = `cover-${Date.now()}.${ext}`;
      // Rule 13: pass File object directly
      const { error: uploadError } = await supabase.storage
        .from("course-covers")
        .upload(path, coverFile, { upsert: true });

      if (uploadError) {
        showToast("Cover upload failed: " + uploadError.message, "err");
        setSaving(false);
        return;
      }

      await supabase
        .from("course_settings")
        .update({
          title: course.title,
          description: course.description,
          thumbnail_url: path, // store PATH not URL (Rule 16)
        })
        .eq("id", course.id);

      setCourse((prev) => (prev ? { ...prev, thumbnail_url: path } : prev));
      setCoverFile(null);
    } else {
      await supabase
        .from("course_settings")
        .update({ title: course.title, description: course.description })
        .eq("id", course.id);
    }

    setSaving(false);
    showToast("Settings saved ✓");
  }

  async function addModule() {
    const supabase = createClient();
    const { data } = await supabase
      .from("modules")
      .insert({ title: "New Module", order_index: modules.length })
      .select()
      .single();
    if (data) {
      const newMod = { ...data, lessons: [] };
      setModules((prev) => [...prev, newMod]);
      setExpandedModules((prev) => new Set([...prev, data.id]));
    }
  }

  async function updateModuleTitle(moduleId: string, title: string) {
    const supabase = createClient();
    await supabase.from("modules").update({ title }).eq("id", moduleId);
  }

  async function deleteModule(moduleId: string) {
    if (!confirm("Delete this module and all its lessons?")) return;
    const supabase = createClient();
    await supabase.from("modules").delete().eq("id", moduleId);
    setModules((prev) => prev.filter((m) => m.id !== moduleId));
    showToast("Module deleted");
  }

  async function addLesson(moduleId: string) {
    const supabase = createClient();
    const mod = modules.find((m) => m.id === moduleId);
    const { data } = await supabase
      .from("videos")
      .insert({
        module_id: moduleId,
        title: "New Lesson",
        storage_path: "placeholder",
        order_index: mod?.lessons.length || 0,
      })
      .select()
      .single();
    if (data) {
      setModules((prev) =>
        prev.map((m) =>
          m.id === moduleId ? { ...m, lessons: [...m.lessons, data] } : m
        )
      );
    }
  }

  async function updateLessonField(
    moduleId: string,
    lessonId: string,
    field: string,
    value: string
  ) {
    const supabase = createClient();
    await supabase
      .from("videos")
      .update({ [field]: value })
      .eq("id", lessonId);
  }

  async function deleteLesson(moduleId: string, lessonId: string) {
    if (!confirm("Delete this lesson?")) return;
    const supabase = createClient();
    await supabase.from("videos").delete().eq("id", lessonId);
    setModules((prev) =>
      prev.map((m) =>
        m.id === moduleId
          ? { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) }
          : m
      )
    );
  }

  async function uploadVideo(
    moduleId: string,
    lessonId: string,
    file: File
  ) {
    setUploadingVideo(lessonId);
    const supabase = createClient();
    const ext = file.name.split(".").pop();
    const path = `videos/${moduleId}/${lessonId}.${ext}`;

    // Rule 13: pass File object directly, NOT ArrayBuffer
    const { error } = await supabase.storage
      .from("course-videos")
      .upload(path, file, { upsert: true });

    if (!error) {
      await supabase
        .from("videos")
        .update({ storage_path: path })
        .eq("id", lessonId);
      setModules((prev) =>
        prev.map((m) =>
          m.id === moduleId
            ? {
                ...m,
                lessons: m.lessons.map((l) =>
                  l.id === lessonId ? { ...l, storage_path: path } : l
                ),
              }
            : m
        )
      );
      showToast("Video uploaded ✓");
    } else {
      showToast("Upload failed: " + error.message, "err");
    }
    setUploadingVideo(null);
  }

  function handleCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setCoverPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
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
      <div className="flex items-center justify-center h-64">
        <div
          className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: "#7C6EF0", borderTopColor: "transparent" }}
        />
      </div>
    );
  }

  return (
    <div className="relative pb-20">
      {/* Toast */}
      {toast && (
        <div
          className="fixed top-6 right-6 px-5 py-3 rounded-xl shadow-2xl z-50 text-sm font-medium"
          style={{
            background: "#0E0E1A",
            border: `1px solid ${
              toast.type === "ok"
                ? "rgba(52,211,153,0.3)"
                : "rgba(239,68,68,0.3)"
            }`,
            color: toast.type === "ok" ? "#34D399" : "#f87171",
          }}
        >
          {toast.msg}
        </div>
      )}

      <h1
        className="text-3xl font-black mb-2"
        style={{ fontFamily: "Syne, sans-serif", color: "#F0EEF8" }}
      >
        Course Builder
      </h1>
      <p className="text-sm mb-10" style={{ color: "#8B87A8" }}>
        Manage your course content, cover image, and curriculum.
      </p>

      {/* ─── Course Settings ─── */}
      <section
        className="rounded-2xl p-8 mb-8"
        style={{ background: "#0E0E1A", border: "1px solid #1A1A2E" }}
      >
        <h2
          className="text-xl font-black mb-7"
          style={{ fontFamily: "Syne, sans-serif", color: "#F0EEF8" }}
        >
          Course Settings
        </h2>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Left: text fields */}
          <div className="space-y-5">
            <div>
              <label
                className="block text-xs font-semibold uppercase tracking-widest mb-2"
                style={{ color: "#8B87A8" }}
              >
                Course Title
              </label>
              <input
                type="text"
                value={course?.title || ""}
                onChange={(e) =>
                  setCourse((prev) =>
                    prev ? { ...prev, title: e.target.value } : prev
                  )
                }
                className="input-base"
                placeholder="My Course"
              />
            </div>
            <div>
              <label
                className="block text-xs font-semibold uppercase tracking-widest mb-2"
                style={{ color: "#8B87A8" }}
              >
                Description
              </label>
              <textarea
                value={course?.description || ""}
                onChange={(e) =>
                  setCourse((prev) =>
                    prev ? { ...prev, description: e.target.value } : prev
                  )
                }
                rows={5}
                className="input-base resize-none"
                placeholder="Describe your course..."
              />
            </div>
          </div>

          {/* Right: cover image */}
          <div>
            <label
              className="block text-xs font-semibold uppercase tracking-widest mb-2"
              style={{ color: "#8B87A8" }}
            >
              Cover Image
            </label>
            <div
              onClick={() => coverInputRef.current?.click()}
              className="w-full rounded-2xl overflow-hidden cursor-pointer relative flex items-center justify-center transition-all"
              style={{
                aspectRatio: "16/9",
                background: "#080810",
                border: "2px dashed #1A1A2E",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "rgba(124,110,240,0.4)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#1A1A2E";
              }}
            >
              {coverPreview ? (
                <>
                  <img
                    src={coverPreview}
                    alt="Cover"
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity"
                    style={{ background: "rgba(0,0,0,0.5)" }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.opacity = "1")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.opacity = "0")
                    }
                  >
                    <span
                      className="text-sm font-semibold px-4 py-2 rounded-xl"
                      style={{ background: "rgba(14,14,26,0.9)", color: "#F0EEF8" }}
                    >
                      Change Image
                    </span>
                  </div>
                </>
              ) : (
                <div className="text-center p-6">
                  <span className="text-3xl mb-3 block">🖼️</span>
                  <p className="text-sm mb-1" style={{ color: "#8B87A8" }}>
                    Click to upload cover image
                  </p>
                  <p className="text-xs" style={{ color: "#4A4668" }}>
                    JPG, PNG, WebP · max 5MB
                  </p>
                </div>
              )}
            </div>
            <input
              ref={coverInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleCoverChange}
              className="hidden"
            />
            {coverFile && (
              <p className="text-xs mt-2" style={{ color: "#A598FF" }}>
                ✓ {coverFile.name} selected — save to upload
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={saveCourseSettings}
            disabled={saving}
            className="btn-primary disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </section>

      {/* ─── Modules ─── */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2
            className="text-xl font-black"
            style={{ fontFamily: "Syne, sans-serif", color: "#F0EEF8" }}
          >
            Modules & Lessons
          </h2>
          <button onClick={addModule} className="btn-primary text-sm">
            + Add Module
          </button>
        </div>

        {modules.length === 0 ? (
          <div
            className="rounded-2xl p-14 text-center"
            style={{
              background: "#0E0E1A",
              border: "2px dashed #1A1A2E",
            }}
          >
            <span className="text-5xl mb-4 block">📚</span>
            <p style={{ color: "#8B87A8" }}>
              No modules yet. Click &ldquo;Add Module&rdquo; to start building your
              curriculum.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {modules.map((mod, modIdx) => (
              <div
                key={mod.id}
                className="rounded-2xl overflow-hidden"
                style={{ background: "#0E0E1A", border: "1px solid #1A1A2E" }}
              >
                {/* Module header */}
                <div
                  className="flex items-center gap-4 px-6 py-5 border-b"
                  style={{ borderColor: "#1A1A2E" }}
                >
                  <span
                    className="text-xs font-mono w-5 shrink-0 text-center"
                    style={{ color: "#4A4668" }}
                  >
                    {modIdx + 1}
                  </span>

                  <input
                    type="text"
                    value={mod.title}
                    onChange={(e) =>
                      setModules((prev) =>
                        prev.map((m) =>
                          m.id === mod.id
                            ? { ...m, title: e.target.value }
                            : m
                        )
                      )
                    }
                    onBlur={() => updateModuleTitle(mod.id, mod.title)}
                    className="flex-1 bg-transparent font-bold text-sm focus:outline-none border-b border-transparent transition-colors pb-0.5"
                    style={{ color: "#F0EEF8", borderBottomColor: "transparent" }}
                    onFocus={(e) =>
                      (e.target.style.borderBottomColor = "#7C6EF0")
                    }
                  />

                  <div className="flex items-center gap-3">
                    <span
                      className="text-xs"
                      style={{ color: "#4A4668" }}
                    >
                      {mod.lessons.length} lesson
                      {mod.lessons.length !== 1 ? "s" : ""}
                    </span>
                    <button
                      onClick={() => toggleModule(mod.id)}
                      className="text-xs px-3 py-1.5 rounded-lg transition-colors"
                      style={{ color: "#8B87A8", background: "#1A1A2E" }}
                    >
                      {expandedModules.has(mod.id) ? "▲ Collapse" : "▼ Expand"}
                    </button>
                    <button
                      onClick={() => deleteModule(mod.id)}
                      className="text-xs px-3 py-1.5 rounded-lg transition-colors"
                      style={{
                        color: "#f87171",
                        background: "rgba(239,68,68,0.08)",
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {/* Lessons list */}
                {expandedModules.has(mod.id) && (
                  <div className="p-4 space-y-3">
                    {mod.lessons.map((lesson, lessonIdx) => {
                      const hasVideo =
                        lesson.storage_path &&
                        lesson.storage_path !== "placeholder";
                      return (
                        <div
                          key={lesson.id}
                          className="rounded-xl p-4"
                          style={{
                            background: "#080810",
                            border: "1px solid #1A1A2E",
                          }}
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className="text-xs font-mono mt-3 w-4 shrink-0 text-center"
                              style={{ color: "#4A4668" }}
                            >
                              {lessonIdx + 1}
                            </span>

                            <div className="flex-1 space-y-2 min-w-0">
                              <input
                                type="text"
                                value={lesson.title}
                                onChange={(e) =>
                                  setModules((prev) =>
                                    prev.map((m) =>
                                      m.id === mod.id
                                        ? {
                                            ...m,
                                            lessons: m.lessons.map((l) =>
                                              l.id === lesson.id
                                                ? {
                                                    ...l,
                                                    title: e.target.value,
                                                  }
                                                : l
                                            ),
                                          }
                                        : m
                                    )
                                  )
                                }
                                onBlur={() =>
                                  updateLessonField(
                                    mod.id,
                                    lesson.id,
                                    "title",
                                    lesson.title
                                  )
                                }
                                className="w-full bg-transparent font-medium text-sm focus:outline-none border-b border-transparent transition-colors pb-0.5"
                                style={{
                                  color: "#F0EEF8",
                                  borderBottomColor: "transparent",
                                }}
                                onFocus={(e) =>
                                  (e.target.style.borderBottomColor = "#7C6EF0")
                                }
                                placeholder="Lesson title..."
                              />
                              <input
                                type="text"
                                value={lesson.description || ""}
                                onChange={(e) =>
                                  setModules((prev) =>
                                    prev.map((m) =>
                                      m.id === mod.id
                                        ? {
                                            ...m,
                                            lessons: m.lessons.map((l) =>
                                              l.id === lesson.id
                                                ? {
                                                    ...l,
                                                    description: e.target.value,
                                                  }
                                                : l
                                            ),
                                          }
                                        : m
                                    )
                                  )
                                }
                                onBlur={() =>
                                  updateLessonField(
                                    mod.id,
                                    lesson.id,
                                    "description",
                                    lesson.description || ""
                                  )
                                }
                                className="w-full bg-transparent text-xs focus:outline-none border-b border-transparent transition-colors pb-0.5"
                                style={{
                                  color: "#8B87A8",
                                  borderBottomColor: "transparent",
                                }}
                                onFocus={(e) =>
                                  (e.target.style.borderBottomColor =
                                    "rgba(124,110,240,0.4)")
                                }
                                placeholder="Short description (optional)..."
                              />
                            </div>

                            <div className="flex items-center gap-2 shrink-0 mt-1">
                              {/* Video upload */}
                              <label className="cursor-pointer">
                                <input
                                  type="file"
                                  accept="video/mp4,video/webm,video/quicktime"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file)
                                      uploadVideo(mod.id, lesson.id, file);
                                  }}
                                />
                                <span
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors border cursor-pointer"
                                  style={
                                    uploadingVideo === lesson.id
                                      ? {
                                          background:
                                            "rgba(124,110,240,0.1)",
                                          color: "#A598FF",
                                          borderColor:
                                            "rgba(124,110,240,0.2)",
                                        }
                                      : hasVideo
                                      ? {
                                          background:
                                            "rgba(52,211,153,0.08)",
                                          color: "#34D399",
                                          borderColor:
                                            "rgba(52,211,153,0.2)",
                                        }
                                      : {
                                          background:
                                            "rgba(124,110,240,0.08)",
                                          color: "#7C6EF0",
                                          borderColor:
                                            "rgba(124,110,240,0.2)",
                                        }
                                  }
                                >
                                  {uploadingVideo === lesson.id
                                    ? "Uploading..."
                                    : hasVideo
                                    ? "✓ Video"
                                    : "↑ Upload"}
                                </span>
                              </label>

                              <button
                                onClick={() =>
                                  deleteLesson(mod.id, lesson.id)
                                }
                                className="text-xs p-1.5 rounded-lg transition-colors"
                                style={{ color: "rgba(239,68,68,0.4)" }}
                                onMouseEnter={(e) =>
                                  (e.currentTarget.style.color = "#f87171")
                                }
                                onMouseLeave={(e) =>
                                  (e.currentTarget.style.color =
                                    "rgba(239,68,68,0.4)")
                                }
                              >
                                ✕
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Add lesson button */}
                    <button
                      onClick={() => addLesson(mod.id)}
                      className="w-full py-3 rounded-xl text-sm transition-all"
                      style={{
                        border: "2px dashed #1A1A2E",
                        color: "#4A4668",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor =
                          "rgba(124,110,240,0.3)";
                        e.currentTarget.style.color = "#A598FF";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = "#1A1A2E";
                        e.currentTarget.style.color = "#4A4668";
                      }}
                    >
                      + Add Lesson
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
