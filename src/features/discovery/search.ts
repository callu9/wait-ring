import legacyStorage from "@/storage";

export type StorePreview = {
  id: number;
  name: string;
  areaDong: string;
  imageUrl: string;
  review: string;
  liked: number;
  keyword: string[];
  waitingFlag: boolean;
  reservationFlag: boolean;
};

export type AvailabilityFilter = "all" | "waiting" | "reservation";
export type StoreSort = "default" | "review" | "liked";

export const storePreviews = legacyStorage.storeData as StorePreview[];

export function filterStores(
  stores: StorePreview[],
  keyword: string,
  availability: AvailabilityFilter = "all",
) {
  const normalizedKeyword = decodeURIComponent(keyword).trim();

  return stores.filter((store) => {
    const matchesKeyword =
      store.name.includes(normalizedKeyword) ||
      store.areaDong.includes(normalizedKeyword) ||
      store.keyword.some((item) => item.includes(normalizedKeyword));
    const matchesAvailability =
      availability === "all" ||
      (availability === "waiting" && store.waitingFlag) ||
      (availability === "reservation" && store.reservationFlag);

    return matchesKeyword && matchesAvailability;
  });
}

export function sortStores(stores: StorePreview[], sort: StoreSort) {
  const sortedStores = [...stores];

  if (sort === "review") {
    return sortedStores.sort((first, second) => Number(second.review) - Number(first.review));
  }
  if (sort === "liked") {
    return sortedStores.sort((first, second) => second.liked - first.liked);
  }

  return sortedStores;
}
