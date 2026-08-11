declare const storage: {
  storeData: Array<{
    id: number;
    name: string;
    areaDong: string;
    imageUrl: string;
    review: string;
    liked: number;
    keyword: string[];
    waitingFlag: boolean;
    reservationFlag: boolean;
  }>;
  reviewData: Array<{
    id: number;
    name: string;
    areaDong: string;
    review: string;
    reviewContent: string;
    nickname: string;
  }>;
  storeDetail: Array<{
    id: number;
    name: string;
    areaDong: string;
    areaDetail: string;
    review: number;
    reviewNum: number;
    liked: number;
    keywords: string[];
    openTime: string;
    closeTime: string;
    closeDay: string;
    images: string[];
    menus: Array<{ id: number; name: string; price: number; detail: string; imageUrl: string }>;
    reviews: Array<{
      id: number;
      review: string;
      reviewContent: string;
      nickname: string;
      timestamp: string;
    }>;
    waitingFlag: boolean;
    reservationFlag: boolean;
  }>;
};

export default storage;
