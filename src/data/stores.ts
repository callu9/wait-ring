// 가상의 매장 목업. 백엔드가 없어서 이 파일이 매장 데이터의 단일 원천이다.

export type Menu = { name: string; price: number; detail: string; signature?: boolean };
export type StoreReview = { nickname: string; rating: number; content: string; date: string };

export type Store = {
  id: number;
  name: string;
  category: string;
  areaDong: string;
  address: string;
  lat: number;
  lng: number;
  rating: number;
  reviewCount: number;
  liked: number;
  keywords: string[];
  openTime: string;
  closeTime: string;
  closeDay: string;
  images: string[];
  menus: Menu[];
  reviews: StoreReview[];
  waitingOpen: boolean;
  /** 현재 대기 중인 팀 수 */
  waitingTeams: number;
  /** 오늘 이미 입장한 팀 수. 대기번호 계산에 쓴다. */
  servedToday: number;
  minutesPerTeam: number;
  reservationOpen: boolean;
  reservationTimes: string[];
};

const photo = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const stores: Store[] = [
  {
    id: 1,
    name: "오프번 버거 성수점",
    category: "양식",
    areaDong: "성수동",
    address: "서울 성동구 연무장길 41 1층",
    lat: 37.5446,
    lng: 127.0557,
    rating: 4.6,
    reviewCount: 1284,
    liked: 3120,
    keywords: ["버거", "수제버거", "프라이"],
    openTime: "11:00",
    closeTime: "21:30",
    closeDay: "연중무휴",
    images: [photo("1568901346375-23c9450c58cd"), photo("1550547660-d9450f859349"), photo("1573080496219-bb080dd4f877")],
    menus: [
      { name: "오프번 클래식", price: 9800, detail: "직화 패티 한 장에 체다, 양파 잼, 하우스 소스", signature: true },
      { name: "더블 치즈 스매시", price: 12500, detail: "얇게 눌러 구운 패티 두 장과 아메리칸 치즈 두 장" },
      { name: "트러플 프라이", price: 6500, detail: "트러플 오일과 파르메산을 올린 감자튀김" },
      { name: "바닐라 쉐이크", price: 6000, detail: "바닐라빈 아이스크림으로 만든 쉐이크" },
    ],
    reviews: [
      { nickname: "성수산책", rating: 5, content: "패티 가장자리가 바삭하게 눌려 있어서 씹는 맛이 좋아요. 40분 기다렸는데 원격으로 걸어 두고 근처 구경하다 들어갔습니다.", date: "2026-12-07" },
      { nickname: "버거순례", rating: 4, content: "클래식이 제일 균형이 좋습니다. 프라이는 둘이서 하나면 충분해요.", date: "2026-12-02" },
      { nickname: "주말엔외식", rating: 4, content: "주말 점심은 대기가 길어요. 평일 저녁에 가면 훨씬 한가합니다.", date: "2026-11-24" },
    ],
    waitingOpen: true,
    waitingTeams: 12,
    servedToday: 86,
    minutesPerTeam: 4,
    reservationOpen: false,
    reservationTimes: [],
  },
  {
    id: 2,
    name: "멘야 고요",
    category: "일식",
    areaDong: "연남동",
    address: "서울 마포구 동교로 262 1층",
    lat: 37.5627,
    lng: 126.9255,
    rating: 4.7,
    reviewCount: 862,
    liked: 1904,
    keywords: ["라멘", "시오라멘", "혼밥"],
    openTime: "11:30",
    closeTime: "21:00",
    closeDay: "매주 월요일",
    images: [photo("1569718212165-3a8278d5f624"), photo("1557872943-16a5ac26437e"), photo("1555126634-323283e090fa")],
    menus: [
      { name: "시오 라멘", price: 10000, detail: "닭 육수에 소금 타레, 얇은 면", signature: true },
      { name: "쇼유 라멘", price: 10500, detail: "간장 타레와 닭 기름으로 낸 깊은 맛" },
      { name: "매운 미소 라멘", price: 11500, detail: "직접 볶은 미소에 고추 기름을 더한 라멘" },
      { name: "차슈 덮밥", price: 4500, detail: "토치로 구운 차슈를 올린 작은 덮밥" },
    ],
    reviews: [
      { nickname: "면식수행", rating: 5, content: "국물이 맑은데 맛은 진합니다. 면 삶기도 매번 일정해요.", date: "2026-12-08" },
      { nickname: "연남주민", rating: 5, content: "카운터 석이라 회전이 빨라요. 앞에 다섯 팀 있었는데 20분쯤 걸렸습니다.", date: "2026-12-01" },
      { nickname: "점심탐험대", rating: 4, content: "매운 미소는 꽤 맵습니다. 차슈 덮밥은 꼭 추가하세요.", date: "2026-11-19" },
    ],
    waitingOpen: true,
    waitingTeams: 5,
    servedToday: 41,
    minutesPerTeam: 5,
    reservationOpen: false,
    reservationTimes: [],
  },
  {
    id: 3,
    name: "스시 온결",
    category: "일식",
    areaDong: "청담동",
    address: "서울 강남구 도산대로81길 12 2층",
    lat: 37.5247,
    lng: 127.0474,
    rating: 4.9,
    reviewCount: 317,
    liked: 2240,
    keywords: ["스시", "오마카세", "기념일"],
    openTime: "12:00",
    closeTime: "22:00",
    closeDay: "매주 일요일",
    images: [photo("1553621042-f6e147245754"), photo("1579871494447-9811cf80d66c"), photo("1534482421-64566f976cfa")],
    menus: [
      { name: "런치 오마카세", price: 68000, detail: "제철 스시 12피스와 계절 요리", signature: true },
      { name: "디너 오마카세", price: 130000, detail: "츠마미 6종과 스시 14피스" },
      { name: "사시미 모리아와세", price: 45000, detail: "그날 들어온 생선으로 구성한 사시미" },
    ],
    reviews: [
      { nickname: "기념일기록", rating: 5, content: "샤리 온도가 좋고 설명을 차분하게 해 주십니다. 기념일에 다시 올 생각이에요.", date: "2026-12-05" },
      { nickname: "초밥한점", rating: 5, content: "런치 구성이 가격 대비 알찹니다. 예약은 일주일 전에 해야 자리가 있어요.", date: "2026-11-28" },
      { nickname: "청담직장인", rating: 4, content: "조용해서 대화하기 좋습니다. 디너는 두 시간 정도 잡으세요.", date: "2026-11-15" },
    ],
    waitingOpen: false,
    waitingTeams: 0,
    servedToday: 0,
    minutesPerTeam: 0,
    reservationOpen: true,
    reservationTimes: ["12:00", "13:30", "18:00", "20:00"],
  },
  {
    id: 4,
    name: "화덕 로쏘",
    category: "양식",
    areaDong: "한남동",
    address: "서울 용산구 이태원로54길 20",
    lat: 37.5345,
    lng: 127.0006,
    rating: 4.5,
    reviewCount: 541,
    liked: 1175,
    keywords: ["피자", "파스타", "화덕피자"],
    openTime: "11:30",
    closeTime: "22:00",
    closeDay: "매주 화요일",
    images: [photo("1565299624946-b28f40a0ae38"), photo("1513104890138-7c749659a591"), photo("1621996346565-e3dbc646d9a9")],
    menus: [
      { name: "마르게리타", price: 19000, detail: "산 마르자노 토마토, 생 모차렐라, 바질", signature: true },
      { name: "부라타 프로슈토 피자", price: 25000, detail: "구운 도우 위에 부라타와 프로슈토를 통째로" },
      { name: "라구 파파르델레", price: 23000, detail: "여섯 시간 끓인 소고기 라구와 넓은 생면" },
      { name: "티라미수", price: 8000, detail: "매일 아침 만드는 마스카르포네 티라미수" },
    ],
    reviews: [
      { nickname: "도우연구", rating: 5, content: "도우 가장자리가 쫄깃하고 탄 향이 적당해요. 마르게리타는 꼭 시키세요.", date: "2026-12-06" },
      { nickname: "한남데이트", rating: 4, content: "웨이팅이 짧은 편이고 예약도 됩니다. 창가 자리가 좋아요.", date: "2026-11-30" },
      { nickname: "파스타러버", rating: 4, content: "라구가 진합니다. 양이 많지 않아서 피자와 같이 주문하는 걸 추천해요.", date: "2026-11-21" },
    ],
    waitingOpen: true,
    waitingTeams: 3,
    servedToday: 28,
    minutesPerTeam: 7,
    reservationOpen: true,
    reservationTimes: ["11:30", "13:00", "17:30", "19:00", "20:30"],
  },
  {
    id: 5,
    name: "담온 한상",
    category: "한식",
    areaDong: "익선동",
    address: "서울 종로구 수표로28길 17",
    lat: 37.5744,
    lng: 126.9897,
    rating: 4.4,
    reviewCount: 698,
    liked: 986,
    keywords: ["한정식", "비빔밥", "솥밥"],
    openTime: "11:00",
    closeTime: "21:00",
    closeDay: "연중무휴",
    images: [photo("1590301157890-4810ed352733"), photo("1498654896293-37aacf113fd9"), photo("1635363638580-c2809d049eee")],
    menus: [
      { name: "담온 한상차림", price: 22000, detail: "갓 지은 솥밥과 제철 반찬 아홉 가지", signature: true },
      { name: "육회 비빔밥", price: 15000, detail: "한우 육회와 나물 여섯 가지" },
      { name: "들기름 메밀면", price: 12000, detail: "직접 짠 들기름과 김 가루를 올린 메밀면" },
      { name: "감자전", price: 11000, detail: "강판에 간 감자로 부친 전" },
    ],
    reviews: [
      { nickname: "부모님과", rating: 5, content: "반찬이 하나하나 정갈합니다. 부모님 모시고 가기 좋아요.", date: "2026-12-04" },
      { nickname: "익선동골목", rating: 4, content: "평일 낮에는 대기 없이 바로 들어갔어요. 솥밥 누룽지가 맛있습니다.", date: "2026-11-27" },
      { nickname: "한끼든든", rating: 4, content: "간이 세지 않아서 편하게 먹었습니다. 주말엔 예약하고 가세요.", date: "2026-11-12" },
    ],
    waitingOpen: true,
    waitingTeams: 0,
    servedToday: 53,
    minutesPerTeam: 6,
    reservationOpen: true,
    reservationTimes: ["11:00", "12:30", "17:30", "19:00"],
  },
  {
    id: 6,
    name: "달밤 그릴하우스",
    category: "양식",
    areaDong: "이태원동",
    address: "서울 용산구 보광로 118 2층",
    lat: 37.5345,
    lng: 126.9946,
    rating: 4.6,
    reviewCount: 455,
    liked: 1432,
    keywords: ["스테이크", "바비큐", "와인"],
    openTime: "17:00",
    closeTime: "23:30",
    closeDay: "매주 월요일",
    images: [photo("1600891964092-4316c288032e"), photo("1544025162-d76694265947"), photo("1632558610168-8377309e34c7")],
    menus: [
      { name: "채끝 스테이크 200g", price: 42000, detail: "참숯에 구운 채끝과 구운 채소", signature: true },
      { name: "우대 갈비 구이", price: 58000, detail: "저온에서 익힌 뒤 숯불로 마무리한 갈비" },
      { name: "그릴드 아스파라거스", price: 9000, detail: "레몬 버터를 곁들인 구운 아스파라거스" },
      { name: "하우스 와인(잔)", price: 9000, detail: "그날 여는 레드 또는 화이트" },
    ],
    reviews: [
      { nickname: "고기는숯불", rating: 5, content: "굽기를 정확하게 맞춰 줍니다. 갈비는 둘이서 나눠 먹기 좋은 양이에요.", date: "2026-12-06" },
      { nickname: "이태원밤", rating: 4, content: "금요일 저녁엔 여덟 팀 정도 기다렸습니다. 바 자리는 회전이 빨라요.", date: "2026-11-29" },
      { nickname: "와인한잔", rating: 5, content: "하우스 와인이 스테이크와 잘 맞습니다. 직원분이 친절했어요.", date: "2026-11-18" },
    ],
    waitingOpen: true,
    waitingTeams: 8,
    servedToday: 17,
    minutesPerTeam: 6,
    reservationOpen: true,
    reservationTimes: ["17:00", "18:30", "20:00", "21:30"],
  },
  {
    id: 7,
    name: "딤섬 만루",
    category: "중식",
    areaDong: "명동",
    address: "서울 중구 명동8길 22 3층",
    lat: 37.5636,
    lng: 126.985,
    rating: 4.3,
    reviewCount: 372,
    liked: 640,
    keywords: ["딤섬", "샤오롱바오", "모임"],
    openTime: "11:00",
    closeTime: "21:30",
    closeDay: "매주 수요일",
    images: [photo("1563245372-f21724e3856d"), photo("1496116218417-1a781b1c416c"), photo("1604908176997-125f25cc6f3d")],
    menus: [
      { name: "하가우", price: 7500, detail: "통새우를 넣은 투명한 피의 딤섬 네 개", signature: true },
      { name: "샤오롱바오", price: 8000, detail: "육즙을 가득 채운 딤섬 네 개" },
      { name: "바질 치킨 볶음", price: 16000, detail: "닭다리살과 두부를 바질과 함께 볶은 요리" },
      { name: "차슈 덮밥", price: 11000, detail: "꿀을 발라 구운 차슈를 올린 덮밥" },
    ],
    reviews: [
      { nickname: "만두원정대", rating: 4, content: "하가우 피가 얇고 새우가 큽니다. 여럿이 가서 종류별로 시키는 게 좋아요.", date: "2026-12-03" },
      { nickname: "명동점심", rating: 4, content: "저녁엔 접수가 일찍 마감돼요. 점심에 가는 걸 추천합니다.", date: "2026-11-25" },
      { nickname: "차한잔", rating: 5, content: "샤오롱바오 육즙이 뜨거우니 조심하세요. 차도 맛있습니다.", date: "2026-11-10" },
    ],
    waitingOpen: false,
    waitingTeams: 0,
    servedToday: 74,
    minutesPerTeam: 5,
    reservationOpen: false,
    reservationTimes: [],
  },
  {
    id: 8,
    name: "모닝 플레이트 서촌",
    category: "카페",
    areaDong: "통의동",
    address: "서울 종로구 자하문로 26",
    lat: 37.5796,
    lng: 126.9719,
    rating: 4.5,
    reviewCount: 929,
    liked: 2015,
    keywords: ["브런치", "팬케이크", "커피"],
    openTime: "08:30",
    closeTime: "17:00",
    closeDay: "매주 화요일",
    images: [photo("1567620905732-2d1ec7ab7445"), photo("1525351484163-7529414344d8"), photo("1495474472287-4d71bcdd2085")],
    menus: [
      { name: "버터밀크 팬케이크", price: 14500, detail: "세 장을 쌓아 메이플 시럽과 버터를 올린 팬케이크", signature: true },
      { name: "에그 토스트 플레이트", price: 13000, detail: "사워도우에 달걀 프라이와 구운 채소" },
      { name: "계절 과일 요거트", price: 8500, detail: "그릭 요거트와 제철 과일, 그래놀라" },
      { name: "플랫 화이트", price: 5500, detail: "고소한 원두로 내린 플랫 화이트" },
    ],
    reviews: [
      { nickname: "아침형인간", rating: 5, content: "팬케이크가 폭신하고 버터 향이 좋아요. 오픈 시간에 가면 바로 앉습니다.", date: "2026-12-07" },
      { nickname: "서촌나들이", rating: 4, content: "주말 11시쯤엔 두세 팀 기다렸어요. 커피도 괜찮습니다.", date: "2026-11-30" },
      { nickname: "브런치메이트", rating: 4, content: "에그 토스트 양이 넉넉합니다. 창이 커서 사진이 잘 나와요.", date: "2026-11-16" },
    ],
    waitingOpen: true,
    waitingTeams: 2,
    servedToday: 64,
    minutesPerTeam: 5,
    reservationOpen: false,
    reservationTimes: [],
  },
];
