import { NextResponse } from "next/server";
import { instagramGetUrl } from "instagram-url-direct";
import axios from "axios";

function getPlatform(link: string) {
  if (link.includes("instagram.com")) return "instagram";
  if (link.includes("tiktok.com")) return "tiktok";
  return null;
}

async function fetchInstagramVideo(link: string) {
  let videoUrl: string | undefined;

  for (let i = 0; i < 3; i++) {
    try {
      const data = await instagramGetUrl(link);
      videoUrl = data.url_list?.[0];
      if (videoUrl) break;
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }

  return videoUrl;
}

export async function POST(req: Request) {
  const body = await req.json();
  let { link } = body;

  if (!link.startsWith("http")) link = "https://" + link;

  const platform = getPlatform(link);
  if (!platform) return NextResponse.json({ error: "Unsupported platform" }, { status: 400 });

  try {
    let videoUrl: string | undefined;

    if (platform === "instagram") {
      videoUrl = await fetchInstagramVideo(link);
    }

    if (platform === "tiktok") {
      const r = await axios.get(`https://www.tikwm.com/api/?url=${encodeURIComponent(link)}`);
      videoUrl = r.data.data.play;
    }

    if (!videoUrl) return NextResponse.json({ error: "Failed to fetch video" }, { status: 404 });

    const response = await axios.get(videoUrl, { responseType: "arraybuffer" });

    return new Response(response.data, {
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename=${platform}-video.mp4`,
      },
    });

  } catch {
    return NextResponse.json({ error: "Failed to download video. Try again later." }, { status: 500 });
  }
}
