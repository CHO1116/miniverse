/**
 * 학교와 동네의 이름 있는 사람들, 부탁(퀘스트), 가게. 순수 데이터.
 *
 * 부탁 종류 (kind)
 *  - fetch:   잃어버린 물건(item)을 찾아서 부탁한 사람에게 돌려주기
 *  - deliver: 부탁한 사람에게서 받은 것을 다른 사람(to)에게 전하기
 *  - goal:    목표(goal)를 이루고 부탁한 사람에게 알리기
 *      goal = { type: 'medal', key, medal } | { type: 'best', key, min } | { type: 'collect', place, count }
 *
 * say: offer(제안) · accept(수락 직후) · waiting(진행 중) · ready(돌려줄 때) · deliver(전해 받는 사람)
 */
export const PEOPLE = [
  {
    id: 'minjun', name: '민준', pos: [24, 12], ry: -Math.PI / 2,
    look: { shirt: 0x1abc9c, pants: 0x2c3e66, hair: 0x1a1a1a, hat: ['cap', 0xe74c3c] },
    activity: 'soccer',
    chat: ['골키퍼 형은 공 쪽으로 따라 움직여. 구석을 노려 봐!', '나도 언젠가 국가대표가 될 거야.'],
  },
  {
    id: 'seoyeon', name: '서연', pos: [31.5, -10.5], ry: -Math.PI / 2,
    look: { shirt: 0xf06292, pants: 0x4b4b4b, hair: 0x4a2f1b, hat: ['ribbon', 0xffffff] },
    chat: ['미끄럼틀 타는 거 좋아해?', '머리핀 다시 찾아서 기분 좋아! 🎀'],
  },
  {
    id: 'teacher', name: '담임 선생님', pos: [6.5, -18], ry: 0,
    look: { shirt: 0x34495e, pants: 0x4b4b4b, hair: 0x4a2f1b, scale: 1.08 },
    chat: ['복도에서는 뛰지 말고, 운동장에서는 마음껏 뛰렴.', '숙제는 다 했니?'],
  },
  {
    id: 'grandma', name: '할머니', pos: [-25, 38.6], ry: 0,
    look: { shirt: 0xa569bd, pants: 0x6d4c41, hair: 0xdedede, scale: 0.92 },
    chat: ['버스가 참 안 오는구나.', '나비가 무릎에서 낮잠을 자는구나. 허허.'],
  },
  {
    id: 'snackOwner', name: '분식집 사장님', pos: [20, 62.9], ry: Math.PI,
    look: { shirt: 0xffffff, pants: 0x2c3e66, hair: 0x2b1d14, scale: 1.05, hat: ['beanie', 0xe74c3c] },
    shop: 'snack',
    chat: ['오늘 떡볶이는 특히 맛있단다!'],
  },
  {
    id: 'stationer', name: '문구점 사장님', pos: [-20, 62.9], ry: Math.PI,
    look: { shirt: 0x8e7cc3, pants: 0x4b4b4b, hair: 0x9e9e9e, scale: 1.02 },
    shop: 'stationery',
    chat: ['새로 들어온 모자가 있단다. 구경해 보렴.'],
  },
  {
    id: 'jiho', name: '지호', pos: [3, 86], ry: Math.PI,
    look: { shirt: 0xf39c12, pants: 0x2c3e66, hair: 0x1a1a1a, scale: 0.8 },
    chat: ['그네 타는 게 제일 재밌어!', '시소 같이 탈 사람 없나…'],
  },
];

export const QUESTS = [
  {
    id: 'hairpin', giver: 'seoyeon', kind: 'fetch', title: '서연이의 머리핀', emoji: '🎀', reward: 30,
    item: { model: 'hairpin', pos: [-10.6, 0.55, 92.8], name: '머리핀', emoji: '🎀' },
    hint: '동네 놀이터 모래밭 (교문 밖, 찻길 건너)',
    say: {
      offer: ['안녕! 혹시 시간 있어?', '어제 동네 놀이터 모래밭에서 놀다가 머리핀을 잃어버렸어. 찾아 줄 수 있어?'],
      accept: ['정말? 고마워! 교문 밖으로 나가서 찻길을 건너면 놀이터가 있어.'],
      waiting: ['놀이터 모래밭 근처에 있을 거야. 반짝이는 걸 찾아봐!'],
      ready: ['어? 그거 내 머리핀이야!', '찾아 줘서 정말 고마워. 이거 받아!'],
    },
  },
  {
    id: 'delivery', giver: 'snackOwner', kind: 'deliver', to: 'teacher', title: '떡볶이 배달', emoji: '🥡', reward: 40,
    hint: '학교 현관 앞의 담임 선생님께 전하기',
    say: {
      offer: ['어서 와!', '학교 담임 선생님이 떡볶이를 주문하셨는데, 가게를 비울 수가 없구나.', '대신 배달해 줄 수 있겠니?'],
      accept: ['고맙다! 선생님은 학교 현관 앞에 계실 거야. 식기 전에 부탁해!'],
      waiting: ['선생님은 학교 현관 앞에 계셔. 부탁한다!'],
      deliver: ['오, 분식집 떡볶이구나! 배달해 줘서 고맙다.', '심부름 값이야. 받으렴.'],
    },
  },
  {
    id: 'cat', giver: 'grandma', kind: 'fetch', title: '할머니의 고양이 나비', emoji: '🐈', reward: 50,
    item: { model: 'cat', pos: [31, 0.45, 77.5], name: '고양이 나비', emoji: '🐈' },
    hint: '나비는 가게 뒤쪽 좁은 골목을 좋아해요',
    say: {
      offer: ['아이고, 얘야…', '우리 고양이 나비가 아침에 나가서 안 들어오는구나. 노란 고양이란다.', '좀 찾아 주겠니?'],
      accept: ['고맙구나. 나비는 좁은 골목을 좋아해. 가게 뒤쪽을 한번 보렴.'],
      waiting: ['나비는 가게 뒤 골목을 좋아한단다.'],
      ready: ['나비야! 어디 갔었니…', '찾아 줘서 정말 고맙다. 할머니가 용돈 줄게.'],
    },
  },
  {
    id: 'goals', giver: 'minjun', kind: 'goal', title: '골키퍼를 이겨라', emoji: '⚽', reward: 40,
    goal: { type: 'best', key: 'school-soccer', min: 3 },
    hint: '민준에게 말을 걸어 골 넣기를 하고, 30초 안에 3골',
    say: {
      offer: ['너 축구 좀 해?', '저기 골키퍼 형 진짜 잘 막아. 30초 안에 골 3개 넣으면 인정해 줄게!'],
      accept: ['준비되면 나한테 말 걸어. 바로 시작하자!'],
      waiting: ['골 3개! 할 수 있지?'],
      ready: ['와, 진짜 3골 넣었네!', '인정! 이거 받아.'],
    },
  },
  {
    id: 'sprint', giver: 'teacher', kind: 'goal', title: '체육대회 연습', emoji: '🏃', reward: 40,
    goal: { type: 'medal', key: 'school-race', medal: 'silver' },
    hint: '운동장 한 바퀴를 🥈 은메달(30초) 안에',
    say: {
      offer: ['체육대회가 얼마 안 남았구나.', '운동장 한 바퀴를 30초 안에 달려 볼래? 해내면 선생님이 상을 주마.'],
      accept: ['출발 발판은 운동장 왼쪽에 있단다. 힘내!'],
      waiting: ['운동장 한 바퀴, 30초 안에! 은메달 이상이면 된단다.'],
      ready: ['30초 안에 들어왔구나! 대단하다.', '약속한 상이다.'],
    },
  },
  {
    id: 'treasure', giver: 'jiho', kind: 'goal', title: '학교의 숨은 물건', emoji: '🔍', reward: 50,
    goal: { type: 'collect', place: 'school', count: 5 },
    hint: '학교의 숨은 물건 5개 모두 찾기 (📒 숨은 물건 탭에 힌트)',
    say: {
      offer: ['나 학교에 숨겨진 물건 이야기 들었어!', '열쇠, 연필, 이름표… 다섯 개가 있대. 다 찾으면 나한테 알려 줘!'],
      accept: ['📒 수첩에 힌트가 있을 거야!'],
      waiting: ['아직 다 못 찾았어? 📒 수첩의 힌트를 봐!'],
      ready: ['우와, 다섯 개 다 찾았구나!', '이건 내가 모은 동전이야. 줄게!'],
    },
  },
];

/** 가게: 주인(keeper)에게 말을 걸어 연다 */
export const SHOPS = {
  stationery: { name: '문구점', keeper: 'stationer', sells: 'outfits', greet: ['어서 오렴. 천천히 골라 봐.'] },
  snack: { name: '분식집', keeper: 'snackOwner', sells: 'snacks', greet: ['뭐 먹을래? 다 맛있단다!'] },
};
