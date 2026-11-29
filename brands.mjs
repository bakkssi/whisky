// 브랜드 도감 데이터. 병 모양은 실제 병을 참고한 단순화된 형태이며 로고는 그리지 않는다.
// shape.type: round | square | tri | flask | decanter
// h: 몸통 높이, r: 반지름(round), w·d: 가로·깊이(square/flask), shoulder: 어깨 높이, neck: 목 길이
// c: 병을 통해 보이는 색(술 또는 유리색), label: 라벨 색, cap: 마개 색, capType: cork | screw | wax | crown
// serve: 즐기는 법 탭의 id (shot | rocks | highball | mizuwari | cocktail)

export const CATEGORIES = [
  { id: "single", ko: "싱글몰트", en: "SINGLE MALT", short: "SINGLE MALT" },
  { id: "blended", ko: "블렌디드", en: "BLENDED", short: "BLENDED" },
  { id: "bourbon", ko: "버번 & 테네시", en: "BOURBON · TENNESSEE", short: "BOURBON" },
  { id: "rye", ko: "라이 & 캐나디안", en: "RYE · CANADIAN", short: "RYE" },
];

export const BRANDS = [
  // ── 싱글몰트 ──
  {
    id: "glenfiddich", taste: [3, 1], cat: "single", ko: "글렌피딕 12년", en: "Glenfiddich 12", origin: "스코틀랜드 · 스페이사이드", abv: 40,
    shape: { type: "tri", h: 44, r: 13, shoulder: 9, neck: 13 }, c: "#2f5a3b", label: "#e9dfc6", cap: "#2a2a2a", capType: "cork", neck: "#c9a85a",
    point: "삼각형 병으로 유명한, 세계에서 가장 많이 팔리는 싱글몰트 중 하나.",
    notes: ["배", "풋사과", "꿀", "은은한 오크"],
    recipe: { name: "애플 하이볼", serve: "highball", items: [["글렌피딕 12년", "45ml"], ["탄산수", "135ml"], ["얇은 사과 슬라이스", "2장"], ["얼음", "잔 가득"]], steps: ["잔에 얼음을 가득 채우고 저어서 잔을 차갑게 해요.", "녹은 물을 버리고 위스키를 붓습니다.", "탄산수를 얼음에 닿지 않게 벽을 따라 부어요.", "사과 슬라이스를 꽂고 아래에서 위로 한 번만 젓습니다."] },
  },
  {
    id: "macallan", taste: [7.2, 1.2], cat: "single", ko: "맥캘란 12년 셰리 오크", en: "The Macallan 12 Sherry Oak", origin: "스코틀랜드 · 스페이사이드", abv: 40,
    shape: { type: "round", h: 46, r: 11.5, shoulder: 7, neck: 13 }, c: "#8c4a1c", label: "#efe6d2", cap: "#3b2a1e", capType: "cork", neck: "#c9a85a",
    point: "스페인 셰리를 머금었던 오크통에서만 숙성해 말린 과일·생강 향이 진해요.",
    notes: ["건포도", "생강", "오렌지 껍질", "나무 향"],
    recipe: { name: "니트 + 다크 초콜릿", serve: "shot", items: [["맥캘란 12년", "30ml"], ["상온의 물", "몇 방울"], ["다크 초콜릿(70%)", "한 조각"]], steps: ["노징 글라스(튤립 잔)에 30ml를 따릅니다.", "잔을 코에서 조금 떨어뜨리고 입을 살짝 벌린 채 향을 맡아요.", "한 모금 머금고 혀 전체로 굴린 뒤 삼킵니다.", "물을 2~3방울 떨어뜨려 향이 어떻게 열리는지 비교해 보세요."] },
  },
  {
    id: "balvenie", taste: [5.2, 0.8], cat: "single", ko: "발베니 12년 더블우드", en: "The Balvenie 12 DoubleWood", origin: "스코틀랜드 · 스페이사이드", abv: 40,
    shape: { type: "round", h: 40, r: 12.5, shoulder: 10, neck: 12 }, c: "#b5732a", label: "#f3efe6", cap: "#4a3424", capType: "cork",
    point: "버번 캐스크에서 숙성한 뒤 셰리 캐스크로 옮겨 마무리(피니시)한 '더블우드'.",
    notes: ["꿀", "바닐라", "시나몬", "셰리 과일"],
    recipe: { name: "오렌지 필 하이볼", serve: "highball", items: [["발베니 12년", "40ml"], ["탄산수", "120ml"], ["오렌지 껍질", "1조각"], ["얼음", "잔 가득"]], steps: ["차갑게 만든 잔에 얼음과 위스키를 넣어요.", "탄산수를 천천히 붓습니다.", "오렌지 껍질을 잔 위에서 비틀어 향 기름을 뿌리고 넣어요.", "한 번만 가볍게 젓습니다."] },
  },
  {
    id: "laphroaig", taste: [6.3, 9], cat: "single", ko: "라프로익 10년", en: "Laphroaig 10", origin: "스코틀랜드 · 아일라", abv: 40,
    shape: { type: "round", h: 46, r: 11, shoulder: 6, neck: 14 }, c: "#5f7f36", label: "#f6f4ee", cap: "#1d1d1d", capType: "cork",
    point: "직접 보리를 피트로 말리는 아일라의 대표 피트 위스키. 소독약·바다 향.",
    notes: ["피트 스모크", "요오드", "바다 소금", "바닐라"],
    recipe: { name: "페니실린 (위에 띄우기)", serve: "cocktail", items: [["블렌디드 스카치", "60ml"], ["레몬즙", "22ml"], ["꿀·생강 시럽", "22ml"], ["라프로익 10년", "7ml (위에 띄움)"]], steps: ["셰이커에 블렌디드 스카치, 레몬즙, 꿀·생강 시럽, 얼음을 넣고 흔들어요.", "큰 얼음을 넣은 온더록 잔에 걸러 붓습니다.", "바 스푼 뒤쪽을 타고 라프로익을 살살 부어 위에 띄워요.", "생강 절편을 올리면 완성. 첫 향은 연기, 맛은 꿀과 레몬."] },
  },
  {
    id: "yamazaki", taste: [5, 2.2], cat: "single", ko: "야마자키 12년", en: "Yamazaki 12", origin: "일본 · 오사카", abv: 43,
    shape: { type: "square", h: 40, w: 30, d: 18, shoulder: 9, neck: 12 }, c: "#c47f2a", label: "#f4f1ea", cap: "#2b2b2b", capType: "cork",
    point: "일본 최초의 몰트 위스키 증류소(1923). 일본 참나무 '미즈나라' 원액이 들어가요.",
    notes: ["감", "복숭아", "백단향", "코코넛"],
    recipe: { name: "미즈와리", serve: "mizuwari", items: [["야마자키 12년", "30ml"], ["차가운 생수", "60~75ml"], ["얼음", "잔 가득"]], steps: ["얼음을 가득 넣고 13번 반 저어 잔을 차갑게 해요.", "위스키를 붓고 다시 13번 반 젓습니다.", "얼음을 보충하고 물을 부어요.", "마지막으로 3번 반 젓습니다. (일본식 정석)"] },
  },
  // ── 블렌디드 ──
  {
    id: "jw-black", taste: [5, 4.8], cat: "blended", ko: "조니워커 블랙 라벨", en: "Johnnie Walker Black Label", origin: "스코틀랜드", abv: 40,
    shape: { type: "square", h: 44, w: 24, d: 24, shoulder: 7, neck: 13 }, c: "#8a4a1a", label: "#1b1b1b", cap: "#1b1b1b", capType: "screw", slant: true, border: true,
    point: "12년 이상 숙성한 여러 지역 원액을 섞은 블렌디드의 기준점. 각진 병과 비스듬한 라벨.",
    notes: ["스모크 약간", "바닐라", "말린 과일", "토피"],
    recipe: { name: "블랙 하이볼", serve: "highball", items: [["조니워커 블랙", "45ml"], ["탄산수", "135ml"], ["레몬 웨지", "1조각"], ["얼음", "잔 가득"]], steps: ["하이볼 잔에 얼음을 가득 채워요.", "위스키를 붓고 몇 번 저어 차갑게 합니다.", "탄산수를 붓고 레몬을 짜서 넣어요.", "한 번만 젓습니다."] },
  },
  {
    id: "ballantines-17", taste: [5.8, 3], cat: "blended", ko: "발렌타인 17년", en: "Ballantine's 17", origin: "스코틀랜드", abv: 40,
    shape: { type: "square", h: 42, w: 26, d: 18, shoulder: 8, neck: 13 }, c: "#a8641c", label: "#ece3cd", cap: "#7a1c1c", capType: "screw", neck: "#a3262a",
    point: "17년 이상 숙성 원액을 섞은 프리미엄 블렌드. 한국에서 특히 사랑받는 선물용 위스키.",
    notes: ["바닐라", "꿀", "오크", "은은한 스모크"],
    recipe: { name: "온더록", serve: "rocks", items: [["발렌타인 17년", "45ml"], ["큰 얼음", "1개"]], steps: ["온더록 잔에 크고 단단한 얼음 하나를 넣어요.", "위스키를 얼음 위로 붓습니다.", "10초쯤 천천히 저어 살짝 차갑게 합니다.", "녹으면서 변하는 맛을 천천히 즐겨요."] },
  },
  {
    id: "chivas-12", taste: [4, 1.6], cat: "blended", ko: "시바스 리갈 12년", en: "Chivas Regal 12", origin: "스코틀랜드", abv: 40,
    shape: { type: "round", h: 34, r: 14, shoulder: 12, neck: 12 }, c: "#b06a1e", label: "#dcd5c3", cap: "#8c7a52", capType: "screw", neck: "#c0c0c0",
    point: "스페이사이드 몰트를 중심으로 한 부드럽고 달콤한 블렌드. 어깨가 넓은 둥근 병.",
    notes: ["꿀", "사과", "바닐라", "헤이즐넛"],
    recipe: { name: "롭 로이", serve: "cocktail", items: [["시바스 리갈 12년", "50ml"], ["스위트 베르무트", "25ml"], ["앙고스투라 비터스", "2대시"], ["체리", "1개"]], steps: ["믹싱 글라스에 얼음과 재료를 모두 넣어요.", "바 스푼으로 20~30초 저어 차갑게 합니다.", "차갑게 해 둔 칵테일 잔에 걸러 붓습니다.", "체리를 꽂아 장식해요. (스카치 버전 맨해튼)"] },
  },
  {
    id: "jameson", taste: [1.8, 0.3], cat: "blended", ko: "제임슨", en: "Jameson", origin: "아일랜드", abv: 40,
    shape: { type: "round", h: 42, r: 11.5, shoulder: 8, neck: 14 }, c: "#2d5a37", label: "#f0e9d6", cap: "#1d1d1d", capType: "screw",
    point: "세 번 증류한 아이리시 블렌드. 가볍고 부드러워 입문용으로 최고.",
    notes: ["꽃", "바닐라", "풋사과", "가벼운 스파이스"],
    recipe: { name: "제임슨 진저 & 라임", serve: "highball", items: [["제임슨", "50ml"], ["진저에일", "150ml"], ["라임 웨지", "1조각"], ["얼음", "잔 가득"]], steps: ["하이볼 잔에 얼음을 가득 채워요.", "제임슨을 붓습니다.", "진저에일을 채우고 라임을 짜서 넣어요.", "한 번만 젓습니다."] },
  },
  {
    id: "kakubin", taste: [2.6, 1], cat: "blended", ko: "산토리 가쿠빈", en: "Suntory Kakubin", origin: "일본", abv: 40,
    shape: { type: "square", h: 40, w: 26, d: 20, shoulder: 10, neck: 12 }, c: "#c98a2e", label: "#e9c74c", cap: "#c9a23a", capType: "screw", hex: true,
    point: "1937년 출시. 거북 등껍질 무늬의 각진 병. 일본에서 하이볼용으로 가장 많이 쓰여요.",
    notes: ["꿀", "레몬", "가벼운 오크", "드라이"],
    recipe: { name: "가쿠 하이볼", serve: "highball", items: [["가쿠빈", "30ml"], ["아주 차가운 탄산수", "120ml"], ["레몬 껍질", "1조각"], ["얼음", "잔 가득"]], steps: ["얼음을 꽉 채운 잔에 위스키를 붓고 저어 차갑게 해요.", "얼음을 보충합니다.", "탄산수를 얼음에 닿지 않게 부어요. (위스키 1 : 탄산수 4)", "레몬 껍질을 짜서 넣고 세로로 한 번만 젓습니다."] },
  },
  // ── 버번 & 테네시 ──
  {
    id: "jack-daniels", taste: [4.6, 2], cat: "bourbon", ko: "잭다니엘 올드 No.7", en: "Jack Daniel's Old No.7", origin: "미국 · 테네시", abv: 40,
    shape: { type: "square", h: 42, w: 24, d: 24, shoulder: 5, neck: 15 }, c: "#8b4a18", label: "#151515", cap: "#151515", capType: "screw", border: true,
    point: "버번처럼 만들지만, 통에 넣기 전 사탕단풍 숯으로 한 방울씩 걸러요(링컨 카운티 공정). 그래서 '테네시 위스키'. 매시빌: 옥수수 80 · 맥아 12 · 호밀 8.",
    notes: ["바나나", "캐러멜", "숯 향", "바닐라"],
    recipe: { name: "잭콕 & 린치버그 레모네이드", serve: "highball", items: [["잭다니엘", "45ml"], ["콜라", "135ml"], ["레몬(또는 라임) 웨지", "1조각"], ["얼음", "잔 가득"]], steps: ["[잭콕] 얼음을 가득 채운 잔에 잭다니엘을 붓고 콜라를 채운 뒤 레몬을 짜 넣어요.", "[린치버그 레모네이드] 잭다니엘 30ml + 트리플 섹 30ml + 레몬즙 30ml를 얼음 잔에 넣어요.", "레몬-라임 탄산음료(사이다) 90ml를 채워요.", "레몬 슬라이스로 장식하고 가볍게 젓습니다."] },
  },
  {
    id: "jim-beam", taste: [3.4, 0.6], cat: "bourbon", ko: "짐빔 화이트", en: "Jim Beam White Label", origin: "미국 · 켄터키", abv: 40,
    shape: { type: "round", h: 44, r: 11.5, shoulder: 7, neck: 14 }, c: "#b8661f", label: "#f2efe6", cap: "#1b1b1b", capType: "screw",
    point: "세계에서 가장 많이 팔리는 버번. 가볍고 달아서 하이볼용으로 좋아요.",
    notes: ["바닐라", "옥수수 단맛", "오크", "후추"],
    recipe: { name: "짐빔 진저 하이볼", serve: "highball", items: [["짐빔", "45ml"], ["진저에일", "135ml"], ["레몬 웨지", "1조각"], ["얼음", "잔 가득"]], steps: ["잔에 얼음을 가득 채워요.", "짐빔을 붓고 저어서 차갑게 합니다.", "진저에일을 채우고 레몬을 짜 넣어요.", "한 번만 젓습니다."] },
  },
  {
    id: "makers-mark", taste: [5.6, 0.4], cat: "bourbon", ko: "메이커스 마크", en: "Maker's Mark", origin: "미국 · 켄터키", abv: 45,
    shape: { type: "square", h: 34, w: 24, d: 24, shoulder: 9, neck: 13 }, c: "#a65a1c", label: "#efe5cc", cap: "#c4161c", capType: "wax",
    point: "호밀 대신 밀을 넣은 '휘티드 버번'(옥수수 70 · 밀 16 · 맥아 14). 병마다 손으로 찍은 빨간 왁스 봉인.",
    notes: ["캐러멜", "바닐라", "구운 빵", "부드러운 단맛"],
    recipe: { name: "위스키 사워", serve: "cocktail", items: [["메이커스 마크", "50ml"], ["레몬즙", "25ml"], ["설탕 시럽", "20ml"], ["달걀 흰자 (선택)", "1개 분"]], steps: ["셰이커에 얼음 없이 모든 재료를 넣고 10초 흔들어 거품을 내요. (달걀 흰자를 쓸 때)", "얼음을 넣고 다시 15초 세게 흔듭니다.", "얼음을 넣은 온더록 잔에 걸러 붓습니다.", "체리나 오렌지 슬라이스로 장식해요."] },
  },
  {
    id: "buffalo-trace", taste: [6.4, 0.9], cat: "bourbon", ko: "버팔로 트레이스", en: "Buffalo Trace", origin: "미국 · 켄터키", abv: 45,
    shape: { type: "round", h: 48, r: 10.5, shoulder: 6, neck: 14 }, c: "#b8611c", label: "#d9ccaa", cap: "#2b2b2b", capType: "cork", neck: "#2f4a3a",
    point: "미국 금주법 시대에도 '약용 위스키'로 생산을 이어간 증류소. 균형 잡힌 맛.",
    notes: ["바닐라", "흑설탕", "민트", "토피"],
    recipe: { name: "올드 패션드", serve: "cocktail", items: [["버팔로 트레이스", "60ml"], ["설탕 시럽", "7.5ml (각설탕 1개)"], ["앙고스투라 비터스", "2~3대시"], ["오렌지 껍질", "1조각"]], steps: ["온더록 잔에 시럽과 비터스를 넣어요. (각설탕이면 비터스를 적셔 으깨요)", "위스키와 큰 얼음을 넣습니다.", "20초쯤 저어 차갑게 희석해요.", "오렌지 껍질을 잔 위에서 비틀어 향을 뿌리고 꽂아요."] },
  },
  {
    id: "wild-turkey-101", taste: [8.4, 1.4], cat: "bourbon", ko: "와일드 터키 101", en: "Wild Turkey 101", origin: "미국 · 켄터키", abv: 50.5,
    shape: { type: "round", h: 44, r: 12, shoulder: 8, neck: 13 }, c: "#9e5016", label: "#e8dcbf", cap: "#3a2a1e", capType: "screw",
    point: "101 proof(50.5%). 낮은 도수로 통에 넣고 물을 적게 타서 진하고 스파이시해요.",
    notes: ["캐러멜", "오렌지", "후추", "진한 오크"],
    recipe: { name: "민트 줄렙", serve: "cocktail", items: [["와일드 터키 101", "60ml"], ["설탕 시럽", "15ml"], ["민트 잎", "8장"], ["잘게 부순 얼음", "잔 가득"]], steps: ["잔에 민트와 시럽을 넣고 살살 눌러 향만 내요. (찢지 말기)", "버번을 붓고 잘게 부순 얼음을 잔 가득 채워요.", "잔 겉에 서리가 낄 때까지 저어요.", "얼음을 더 쌓고 민트 다발을 꽂아 장식합니다."] },
  },
  // ── 라이 & 캐나디안 ──
  {
    id: "bulleit-rye", taste: [5.6, 1.1], cat: "rye", ko: "불렛 라이", en: "Bulleit Rye", origin: "미국 · 인디애나", abv: 45,
    shape: { type: "flask", h: 46, w: 26, d: 13, shoulder: 8, neck: 13 }, c: "#b4762a", label: "#3d6b4a", cap: "#2a2a2a", capType: "cork", slant: true,
    point: "호밀 95% · 맥아 5%. 옛 약병 같은 납작한 병, 스파이시하고 드라이해요.",
    notes: ["호밀 스파이스", "후추", "바닐라", "체리"],
    recipe: { name: "맨해튼", serve: "cocktail", items: [["불렛 라이", "60ml"], ["스위트 베르무트", "30ml"], ["앙고스투라 비터스", "2대시"], ["체리", "1개"]], steps: ["믹싱 글라스에 얼음과 재료를 모두 넣어요.", "20~30초 저어 차갑게 합니다. (흔들지 않기)", "차갑게 해 둔 칵테일 잔에 걸러 붓습니다.", "체리를 넣어 장식해요."] },
  },
  {
    id: "wild-turkey-rye", taste: [4.2, 1.3], cat: "rye", ko: "와일드 터키 라이", en: "Wild Turkey Rye", origin: "미국 · 켄터키", abv: 40.5,
    shape: { type: "round", h: 44, r: 11.5, shoulder: 8, neck: 13 }, c: "#a45e22", label: "#e9e1cf", cap: "#5a1c1c", capType: "screw",
    point: "81 proof. 칵테일에 넣어도 호밀 향이 또렷하게 살아 있는 라이.",
    notes: ["호밀 빵", "시나몬", "꿀", "시트러스"],
    recipe: { name: "사제락", serve: "cocktail", items: [["와일드 터키 라이", "60ml"], ["각설탕", "1개"], ["페이쇼드 비터스", "3대시"], ["압생트", "몇 방울 (잔 헹구기)"]], steps: ["차갑게 한 온더록 잔을 압생트로 헹구고 남은 것은 버려요.", "믹싱 글라스에 각설탕과 비터스를 넣고 으깹니다.", "위스키와 얼음을 넣고 저어 차갑게 해요.", "얼음 없이 잔에 걸러 붓고 레몬 껍질을 비틀어 향을 뿌립니다."] },
  },
  {
    id: "rittenhouse", taste: [7.4, 1.7], cat: "rye", ko: "리튼하우스 라이", en: "Rittenhouse Rye BiB", origin: "미국 · 켄터키", abv: 50,
    shape: { type: "round", h: 38, r: 12.5, shoulder: 9, neck: 13 }, c: "#9b4f1b", label: "#ece2c8", cap: "#1d1d1d", capType: "screw",
    point: "보틀드 인 본드: 한 증류소·한 시즌 원액을 4년 이상 숙성해 50%로 병입. 바텐더들이 아끼는 라이.",
    notes: ["다크 초콜릿", "호밀 스파이스", "건포도", "오크"],
    recipe: { name: "불바디에", serve: "cocktail", items: [["리튼하우스 라이", "45ml"], ["캄파리", "30ml"], ["스위트 베르무트", "30ml"], ["오렌지 껍질", "1조각"]], steps: ["믹싱 글라스에 얼음과 세 재료를 넣어요.", "20~30초 저어 차갑게 합니다.", "칵테일 잔(또는 큰 얼음 넣은 온더록 잔)에 걸러 부어요.", "오렌지 껍질 향을 뿌려 마무리. (네그로니의 위스키 버전)"] },
  },
  {
    id: "crown-royal", taste: [3, 0.2], cat: "rye", ko: "크라운 로얄", en: "Crown Royal", origin: "캐나다", abv: 40,
    shape: { type: "decanter", h: 30, r: 14, shoulder: 10, neck: 10 }, c: "#b87328", label: null, cap: "#c9a23a", capType: "crown",
    point: "1939년 영국 국왕의 캐나다 방문을 기념해 탄생. 왕관 모양 병과 보라색 주머니.",
    notes: ["바닐라", "메이플", "말린 과일", "부드러움"],
    recipe: { name: "크라운 진저", serve: "highball", items: [["크라운 로얄", "45ml"], ["진저에일", "135ml"], ["라임 웨지", "1조각"], ["얼음", "잔 가득"]], steps: ["잔에 얼음을 가득 채워요.", "크라운 로얄을 붓습니다.", "진저에일을 채우고 라임을 짜 넣어요.", "한 번만 젓습니다."] },
  },
  {
    id: "canadian-club", taste: [2.2, 0.9], cat: "rye", ko: "캐나디안 클럽", en: "Canadian Club", origin: "캐나다", abv: 40,
    shape: { type: "flask", h: 44, w: 24, d: 14, shoulder: 9, neck: 13 }, c: "#b77a35", label: "#f2eee4", cap: "#1d1d1d", capType: "screw",
    point: "1858년부터. 원액을 통에 넣기 전에 먼저 섞는 '숙성 전 블렌딩'으로 매끄러운 맛.",
    notes: ["바닐라", "캐러멜", "가벼운 호밀", "깔끔함"],
    recipe: { name: "토론토 칵테일", serve: "cocktail", items: [["캐나디안 클럽", "60ml"], ["페르넷 브랑카", "7.5ml"], ["설탕 시럽", "7.5ml"], ["앙고스투라 비터스", "2대시"]], steps: ["믹싱 글라스에 얼음과 모든 재료를 넣어요.", "20~30초 저어 차갑게 합니다.", "차갑게 한 칵테일 잔에 걸러 붓습니다.", "오렌지 껍질로 향을 더해요."] },
  },
];

// ── 즐기는 법 ──
// layers: 아래에서 위로 [종류, 비율]. 그림 속 잔의 층 높이가 이 비율 그대로다.
export const SERVES = [
  {
    id: "shot", ko: "샷 · 니트", en: "SHOT · NEAT", glass: "샷 글라스 / 노징 글라스", amount: "30~45ml", temp: "상온",
    layers: [["whisky", 1]], ice: 0,
    summary: "아무것도 섞지 않고 그대로. 위스키 본연의 향과 맛을 가장 잘 느끼는 방법.",
    steps: ["잔에 30ml 정도를 따라요.", "잔을 코에서 조금 떨어뜨리고, 입을 살짝 벌린 채 향을 맡아요.", "조금 머금고 혀 전체로 굴린 뒤 삼킵니다.", "물을 2~3방울 떨어뜨리면 숨어 있던 향이 열려요."],
    tip: "단숨에 털어 넣는 '원샷'보다, 작은 모금으로 나눠 마셔야 향이 보여요.",
    suits: ["macallan", "balvenie", "laphroaig", "yamazaki"],
  },
  {
    id: "rocks", ko: "온더록", en: "ON THE ROCKS", glass: "온더록(록스) 글라스", amount: "45ml + 큰 얼음 1개", temp: "차갑게",
    layers: [["whisky", 1]], ice: "big",
    summary: "큰 얼음 하나 위에 위스키를. 차가워지며 알코올 자극이 줄고, 녹으며 맛이 변해요.",
    steps: ["잔에 크고 단단한 얼음을 하나 넣어요. (작은 얼음은 빨리 녹아 싱거워져요)", "위스키를 얼음 위로 부어요.", "10초 정도 천천히 저어요.", "녹아가는 동안 달라지는 맛을 천천히 즐겨요."],
    tip: "얼음이 클수록 천천히 녹아요. 집에서는 실리콘 큰얼음 틀이 유용해요.",
    suits: ["ballantines-17", "wild-turkey-101", "buffalo-trace", "chivas-12"],
  },
  {
    id: "highball", ko: "하이볼", en: "HIGHBALL", glass: "하이볼(톨) 글라스", amount: "위스키 1 : 탄산수 3~4", temp: "아주 차갑게",
    layers: [["whisky", 1], ["soda", 3]], ice: "cubes",
    summary: "위스키에 탄산수를 섞어 길고 시원하게. 식사와 함께 가장 부담 없는 방법.",
    steps: ["잔에 얼음을 가득 채우고 저어 잔을 차갑게 해요.", "위스키 45ml를 붓고 저어요.", "차가운 탄산수 135ml를 얼음에 닿지 않게 벽을 따라 부어요.", "바 스푼으로 아래에서 위로 한 번만 젓습니다. (많이 저으면 탄산이 빠져요)"],
    tip: "탄산수 대신 진저에일이나 콜라를 쓰면 진저 하이볼, 잭콕이 돼요.",
    suits: ["glenfiddich", "kakubin", "jw-black", "jameson", "jim-beam", "jack-daniels"],
  },
  {
    id: "mizuwari", ko: "미즈와리", en: "MIZUWARI", glass: "하이볼(톨) 글라스", amount: "위스키 1 : 물 2~2.5", temp: "차갑게",
    layers: [["whisky", 1], ["water", 2.2]], ice: "cubes",
    summary: "일본식 '물 타기'. 차가운 물이 향을 부드럽게 펼쳐 줘서 식사와 잘 어울려요.",
    steps: ["얼음을 가득 넣고 13번 반 저어 잔을 차갑게 해요.", "위스키를 붓고 다시 13번 반 저어요.", "얼음을 보충하고 차가운 생수를 부어요.", "마지막으로 3번 반 젓습니다."],
    tip: "물은 경수보다 부드러운 연수(국내 생수 대부분)가 잘 맞아요.",
    suits: ["yamazaki", "kakubin", "chivas-12"],
  },
  {
    id: "cocktail", ko: "칵테일", en: "COCKTAIL", glass: "칵테일(쿠페) 글라스", amount: "예: 맨해튼 = 위스키 2 : 베르무트 1", temp: "아주 차갑게",
    layers: [["whisky", 2], ["vermouth", 1]], ice: 0, garnish: "cherry",
    summary: "다른 술·시럽·비터스와 섞어 새로운 맛으로. 버번과 라이가 특히 잘 어울려요.",
    steps: ["믹싱 글라스에 얼음과 재료를 넣어요. (맨해튼: 위스키 60ml, 스위트 베르무트 30ml, 비터스 2대시)", "바 스푼으로 20~30초 저어 차갑게 희석해요.", "차갑게 해 둔 쿠페 잔에 얼음을 거르고 따라요.", "체리나 오렌지 껍질로 장식해요."],
    tip: "술만 섞을 땐 '젓기', 과일즙·달걀이 들어가면 '흔들기'가 기본 규칙이에요.",
    suits: ["bulleit-rye", "buffalo-trace", "makers-mark", "rittenhouse", "wild-turkey-rye", "canadian-club"],
  },
];
