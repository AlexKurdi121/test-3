"use client";

import { useState } from "react";
import axios from "axios";

export default function Home() {
  const [platform, setPlatform] = useState("instagram");
  const [link, setLink] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCheck = async () => {
    if (!link.trim()) return setError("Please enter a video link");

    setLoading(true);
    setError("");
    setVideoUrl("");

    try {
      const res = await axios.post("/api/check", { link }); // ✔ NEXT.JS API

      setVideoUrl(res.data.videoUrl);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to fetch video");
    }

    setLoading(false);
  };

  const handleDownload = async () => {
    if (!videoUrl) return;

    setLoading(true);
    setError("");

    try {
      const res = await axios.post(
        "/api/download", // ✔ NEXT.JS API
        { link },
        { responseType: "blob" }
      );

      const blob = new Blob([res.data], { type: "video/mp4" });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `${platform}-video.mp4`;
      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError("Failed to download video");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0b0f19] text-white p-6">
      <div className="bg-[#141a28] w-full max-w-lg p-8 rounded-2xl shadow-xl border border-gray-700/40">
        
        <h1 className="text-3xl font-bold text-center mb-8 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          Video Downloader
        </h1>

        {/* Platform Buttons */}
        <div className="flex justify-center gap-4 mb-6">
          {["instagram", "tiktok"].map((p) => (
            <button
              key={p}
              onClick={() => {
                setPlatform(p);
                setLink("");
                setError("");
                setVideoUrl("");
              }}
              className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all ${
                platform === p
                  ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-purple-500/30 scale-105"
                  : "bg-gray-700 text-gray-300 hover:bg-gray-600"
              }`}
            >
              {p.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Input */}
        <input
          type="text"
          placeholder={`Paste ${platform} video link here...`}
          value={link}
          onChange={(e) => setLink(e.target.value)}
          className="w-full p-3 rounded-xl bg-[#1b2233] border border-gray-700 focus:ring-2 focus:ring-blue-500 outline-none mb-4 text-sm"
        />

        {/* Check Button */}
        <button
          onClick={handleCheck}
          disabled={loading}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-yellow-500 to-yellow-600 text-black font-semibold transition hover:brightness-110 disabled:opacity-50"
        >
          {loading ? "Checking..." : "Check Video"}
        </button>

        {/* Error */}
        {error && <p className="text-red-400 text-center mt-4">{error}</p>}

        {/* Video Actions */}
        {videoUrl && (
          <div className="flex justify-between mt-6">
            <a
              href={videoUrl}
              target="_blank"
              className="px-5 py-2 rounded-xl bg-green-600 hover:bg-green-700 transition"
            >
              Show Video
            </a>
            <button
              onClick={handleDownload}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 transition"
            >
              {loading ? "Downloading..." : "Download"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
