"use client";
import { useRef, useState } from "react";

export default function VideoPlayer({ url }: { url: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState(false);

  return (
    <div
      className="w-full rounded-2xl overflow-hidden"
      style={{ background: "#000", aspectRatio: "16/9" }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {error ? (
        <div className="w-full h-full flex flex-col items-center justify-center gap-4">
          <span className="text-4xl">⚠️</span>
          <p className="text-sm" style={{ color: "#8B87A8" }}>
            Video failed to load.
          </p>
          <button
            onClick={() => {
              setError(false);
              videoRef.current?.load();
            }}
            className="text-sm px-4 py-2 rounded-lg transition-colors"
            style={{
              background: "rgba(255,255,255,0.08)",
              color: "white",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            Retry
          </button>
        </div>
      ) : (
        <video
          ref={videoRef}
          src={url}
          controls
          controlsList="nodownload"
          className="w-full h-full"
          playsInline
          onError={() => setError(true)}
          style={{ display: "block" }}
        />
      )}
    </div>
  );
}
