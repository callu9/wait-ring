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
};

export default storage;
