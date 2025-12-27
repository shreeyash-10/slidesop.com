import { NextResponse } from "next/server";
import { getDeck } from "@/lib/deckStore";

type Params = {
  params: { deckId: string };
};

export async function GET(_req: Request, { params }: Params) {
  const deck = getDeck(params.deckId);
  if (!deck) {
    return NextResponse.json({ error: "Deck not found" }, { status: 404 });
  }

  return NextResponse.json({
    deckId: deck.id,
    name: deck.name,
    slideCount: deck.slides.length,
    config: deck.config,
  });
}
