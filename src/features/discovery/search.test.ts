import { filterStores, sortStores, type StorePreview } from "./search";

const stores: StorePreview[] = [
  {
    id: 1,
    name: "고든램지 버거",
    areaDong: "신천동",
    imageUrl: "https://example.com/1.jpg",
    review: "4.8",
    liked: 1326,
    keyword: ["양식", "버거"],
    waitingFlag: true,
    reservationFlag: false,
  },
  {
    id: 2,
    name: "호랑이식당",
    areaDong: "영등포동",
    imageUrl: "https://example.com/2.jpg",
    review: "4.3",
    liked: 26,
    keyword: ["일식", "라멘"],
    waitingFlag: true,
    reservationFlag: true,
  },
];

test("filters stores by keyword and reservation availability", () => {
  expect(filterStores(stores, "영등포", "reservation")).toEqual([stores[1]]);
});

test("sorts matching stores by likes without mutating the input", () => {
  expect(sortStores(stores, "liked")).toEqual([stores[0], stores[1]]);
  expect(stores.map((store) => store.id)).toEqual([1, 2]);
});
