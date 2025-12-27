import { NextResponse } from "next/server";
import { getDeck, getSlide } from "@/lib/deckStore";

type Params = {
  params: { deckId: string; n: string };
};

export async function GET(_req: Request, { params }: Params) {
  const slideNumber = Number(params.n);
  if (Number.isNaN(slideNumber) || slideNumber < 1) {
    return NextResponse.json(
      { error: "Slide index must be a positive number" },
      { status: 400 }
    );
  }

  const deck = getDeck(params.deckId);
  if (!deck) {
    return NextResponse.json({ error: "Deck not found" }, { status: 404 });
  }

  const slide = getSlide(params.deckId, slideNumber);
  if (!slide) {
    return NextResponse.json({ error: "Slide not found" }, { status: 404 });
  }

  return NextResponse.json({
    deckId: params.deckId,
    deckName: deck.name,
    slide,
  });
}
