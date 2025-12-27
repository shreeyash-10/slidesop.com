import { NextResponse } from "next/server";
import { createDeck } from "@/lib/deckStore";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const slideCount = Number(formData.get("slideCount")) || 5;
    const file = formData.get("file");

    const name =
      typeof file === "object" && file && "name" in file
        ? (file as File).name
        : "deck.pdf";

    const deck = createDeck(name, Math.max(slideCount, 1));

    return NextResponse.json({
      deckId: deck.id,
      slideCount: deck.slides.length,
      name: deck.name,
    });
  } catch (error) {
    console.error("[api/upload] failed", error);
    return NextResponse.json(
      { error: "Unable to upload deck placeholder" },
      { status: 500 }
    );
  }
}
