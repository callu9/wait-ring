import legacyStorage from "@/storage";

export type StoreDetail = (typeof legacyStorage.storeDetail)[number];

export function getStoreDetail(id: number): StoreDetail | null {
  return legacyStorage.storeDetail.find((store) => store.id === id) ?? null;
}
