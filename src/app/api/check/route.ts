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

  // Retry up to 3 times
  for (let i = 0; i < 3; i++) {
    try {
      const data = await instagramGetUrl(link);
      videoUrl = data.url_list?.[0];
      if (videoUrl) break; // success
    } catch {
      await new Promise((r) => setTimeout(r, 500)); // small delay before retry
    }
  }

  return videoUrl;
}

export async function POST(req: Request) {
  const body = await req.json();
  let { link } = body;

  // ensure full URL
  if (!link.startsWith("http")) link = "https://" + link;

  if (!link) return NextResponse.json({ error: "No link provided" }, { status: 400 });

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

    if (!videoUrl) {
      return NextResponse.json({ error: "Failed to fetch video. It may be private or restricted." }, { status: 404 });
    }

    return NextResponse.json({ videoUrl });

  } catch {
    return NextResponse.json({ error: "Failed to fetch video. Try again later." }, { status: 500 });
  }
}
