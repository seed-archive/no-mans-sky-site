import { useQuery, keepPreviousData } from "@tanstack/react-query";
import type { Book, CardSlice } from "@seed-archive/ui/crafting";

import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  BENCH_SLUGS,
  cardPath,
  stationPath,
  type Bench,
  type RecipePage,
} from "@/lib/archive/recipe-book";
import { BASE_PATH } from "@/lib/site";

// The recipe book's slices, asked of the site's static endpoints through
// TanStack Query (the portal's docs/crafting.md, The data; the `react` rule,
// Server data): a slice never changes before the next deploy.

async function slice<T>(path: string): Promise<T> {
  const response = await fetch(`${BASE_PATH}${path}`);
  if (!response.ok) {
    throw new Error(`${path}: ${response.status}`);
  }
  return response.json();
}

// An item card's slice; none asked while no card is open.
export function useCardSlice(id: string | null) {
  const language = useLanguage();
  return useQuery({
    queryKey: ["recipes", "item", id, language],
    queryFn: () => slice<CardSlice>(cardPath(id!, language)),
    enabled: id !== null,
    staleTime: Infinity,
  });
}

// A bench's slice. The page's first bench comes drawn by the server (`first`),
// so its query starts with it; another bench keeps the last slice in view until
// its own arrives.
export function useStationSlice(
  page: RecipePage,
  bench: Bench,
  first: { bench: Bench; book: Book },
) {
  const language = useLanguage();
  return useQuery({
    queryKey: ["recipes", page, null, BENCH_SLUGS[bench], language],
    queryFn: () => slice<Book>(stationPath(page, bench, language)),
    initialData: bench === first.bench ? first.book : undefined,
    placeholderData: keepPreviousData,
    staleTime: Infinity,
  });
}
