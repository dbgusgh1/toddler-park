/* 낱말·놀이 목록 */
const W = {}; // key -> {ko, en, cat}
[
  ['bear','곰','bear','a'],['dog','강아지','dog','a'],['cat','고양이','cat','a'],['rabbit','토끼','rabbit','a'],['pig','돼지','pig','a'],
  ['cow','소','cow','a'],['sheep','양','sheep','a'],['mouse','쥐','mouse','a'],['tiger','호랑이','tiger','a'],['lion','사자','lion','a'],
  ['monkey','원숭이','monkey','a'],['panda','판다','panda','a'],['elephant','코끼리','elephant','a'],['giraffe','기린','giraffe','a'],['horse','말','horse','a'],
  ['frog','개구리','frog','a'],['duck','오리','duck','a'],['chick','병아리','chick','a'],['chicken','닭','chicken','a'],['penguin','펭귄','penguin','a'],
  ['fish','물고기','fish','a'],['dino','공룡','dinosaur','a'],['turtle','거북이','turtle','a'],['ladybug','무당벌레','ladybug','a'],['whale','고래','whale','a'],
  ['octopus','문어','octopus','a'],['snail','달팽이','snail','a'],['butterfly','나비','butterfly','a'],
  ['apple','사과','apple','f'],['banana','바나나','banana','f'],['grapes','포도','grapes','f'],['strawberry','딸기','strawberry','f'],['tangerine','귤','orange','f'],
  ['lemon','레몬','lemon','f'],['cherry','체리','cherry','f'],['carrot','당근','carrot','f'],['watermelon','수박','watermelon','f'],['cheese','치즈','cheese','f'],
  ['broccoli','브로콜리','broccoli','f'],['corn','옥수수','corn','f'],['eggplant','가지','eggplant','f'],['cucumber','오이','cucumber','f'],
  ['car','자동차','car','t'],['bus','버스','bus','t'],['ball','공','ball','t'],['balloon','풍선','balloon','t'],['umbrella','우산','umbrella','t'],
  ['house','집','house','t'],['tree','나무','tree','t'],['flower','꽃','flower','t'],['sun','해','sun','t'],['moon','달','moon','t'],['star','별','star','t'],
  ['egg','알','egg','t'],['drum','북','drum','t'],['gift','선물','gift','t'],['cake','케이크','cake','t'],['hat','모자','hat','t'],['shoes','신발','shoes','t']
].forEach(([k, ko, en, c]) => W[k] = { k, ko, en, c });
const EASY_WORDS = ['dog','cat','pig','cow','duck','bear','rabbit','fish','apple','banana','car','ball','sun','moon','star','flower','tree','house','egg','balloon'];

const NUM_KO = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
const CNT_KO = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
const NUM_EN = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

const COLORS = {
  red: { ko: '빨간색', en: 'red', hex: '#E8392E' }, yellow: { ko: '노란색', en: 'yellow', hex: '#FFC81F' }, green: { ko: '초록색', en: 'green', hex: '#38B257' },
  blue: { ko: '파란색', en: 'blue', hex: '#2F8CE0' }, purple: { ko: '보라색', en: 'purple', hex: '#9B5BD6' }, orange: { ko: '주황색', en: 'orange', hex: '#FF8A1F' }, pink: { ko: '분홍색', en: 'pink', hex: '#FF8FB8' }
};
const SHAPES = { circle: { ko: '동그라미', en: 'circle' }, triangle: { ko: '세모', en: 'triangle' }, square: { ko: '네모', en: 'square' }, star: { ko: '별', en: 'star' }, heart: { ko: '하트', en: 'heart' } };

/* 자음: 글자, 이름, 낱말 key */
const JAMO = [['ㄱ','기역','giraffe'],['ㄴ','니은','butterfly'],['ㄷ','디귿','carrot'],['ㄹ','리을','lemon'],['ㅁ','미음','octopus'],['ㅂ','비읍','banana'],['ㅅ','시옷','apple'],
  ['ㅇ','이응','duck'],['ㅈ','지읒','car'],['ㅊ','치읓','cheese'],['ㅋ','키읔','elephant'],['ㅌ','티읕','rabbit'],['ㅍ','피읖','grapes'],['ㅎ','히읗','tiger']];
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const syl = (c, v) => String.fromCharCode(0xAC00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28);
const choOf = w => { const c = w.charCodeAt(0) - 0xAC00; return c >= 0 && c < 11172 ? CHO[Math.floor(c / 588)] : ''; };
const VOWEL_NAME = { 'ㅏ': '아', 'ㅗ': '오', 'ㅣ': '이', 'ㅜ': '우', 'ㅓ': '어' };

/* 알파벳 → 낱말 */
const ABC = { A: 'apple', B: 'ball', C: 'cat', D: 'dog', E: 'egg', F: 'fish', G: 'grapes', H: 'house', L: 'lion', M: 'moon', O: 'octopus', P: 'pig', S: 'sun', T: 'tiger', W: 'whale' };

const ANIMAL_SOUNDS = [['dog','멍멍','woof'],['cat','야옹','meow'],['cow','음매','moo'],['pig','꿀꿀','oink'],['duck','꽥꽥','quack'],['chicken','꼬끼오','cock-a-doodle-doo'],
  ['sheep','메에','baa'],['frog','개굴개굴','ribbit'],['tiger','어흥','roar'],['chick','삐약삐약','peep'],['horse','히힝','neigh'],['mouse','찍찍','squeak']];
const FOODS = [['rabbit','carrot'],['monkey','banana'],['dog','bone'],['cat','fish'],['panda','bamboo'],['mouse','cheese'],['bear','honey'],['cow','grass']];
const FOOD_NAME = { bone: ['뼈다귀', 'bone'], bamboo: ['대나무', 'bamboo'], honey: ['꿀', 'honey'], grass: ['풀', 'grass'] };
const FRUIT_COLOR = { red: ['apple','strawberry','cherry'], yellow: ['banana','lemon','corn'], green: ['greenapple','broccoli','cucumber'], purple: ['grapes','eggplant'], orange: ['tangerine','carrot'] };
const CAT_KEYS = ['bear','rabbit','cat','dog','panda','pig','tiger','duck','frog','monkey'];

/* 종류(탭)와 놀이 — min: 가장 어린 나이 */
const CATS = [
  { id: 'hangul', ko: '한글', en: 'Korean', icon: '가', color: '#FF8FB8' },
  { id: 'english', ko: '영어', en: 'English', icon: 'ABC', color: '#7CC0FF' },
  { id: 'number', ko: '숫자', en: 'Numbers', icon: '123', color: '#FFC94D' },
  { id: 'nature', ko: '동물', en: 'Animals', img: 'bear', color: '#9BD978' },
  { id: 'colorshape', ko: '색·모양', en: 'Colors', img: 'star_blue', color: '#C7A6FF' },
  { id: 'think', ko: '생각', en: 'Thinking', img: 'gift', color: '#FFB08A' },
  { id: 'life', ko: '마음·생활', en: 'Me', img: 'heart', color: '#FF9AA8' }
];
const GAME_LIST = [
  ['wordfind', 'hangul', '낱말 찾기', 'apple', 2], ['balloon', 'hangul', '자음 풍선', 'balloon_pink', 3], ['trace', 'hangul', '글자 따라 쓰기', 'star', 3],
  ['firstsound', 'hangul', '첫소리 찾기', 'giraffe', 4], ['hanbuild', 'hangul', '글자 만들기', 'gift', 4], ['train', 'hangul', '한글 기차', 'bus', 4], ['bubble', 'hangul', '비눗방울 팡팡', 'chick', 2],
  ['engword', 'english', 'English Words', 'dog', 2], ['colorpop', 'english', 'Color Pop', 'balloon_red', 2], ['abc', 'english', 'ABC 풍선', 'ball', 3], ['engcount', 'english', 'Count in English', 'cherry', 3], ['mart', 'english', '영어 마트', 'basket', 3],
  ['egg', 'number', '공룡알 깨기', 'egg', 2], ['apple', 'number', '사과 바구니', 'basket', 2], ['fish', 'number', '몇 마리일까?', 'fish', 2], ['drum', 'number', '둥둥 북 치기', 'drum', 2],
  ['cake', 'number', '생일 케이크', 'cake', 2], ['frog', 'number', '개구리 점프', 'frog', 3], ['bug', 'number', '무당벌레 점', 'ladybug', 2],
  ['sound', 'nature', '누구 소리일까?', 'tiger', 2], ['shadow', 'nature', '그림자 찾기', 'cat', 2], ['size', 'nature', '큰 거 작은 거', 'elephant', 2], ['feed', 'nature', '동물 밥 주기', 'carrot', 2],
  ['sort', 'colorshape', '색깔 바구니', 'strawberry', 2], ['cham', 'colorshape', '색깔 공룡', 'dino', 2], ['shape', 'colorshape', '모양 맞추기', 'triangle_red', 2],
  ['memory', 'think', '짝꿍 카드', 'panda', 2], ['puzzle', 'think', '그림 퍼즐', 'lion', 2], ['hide', 'think', '어디 숨었니?', 'house', 3], ['peek', 'think', '까꿍 놀이', 'rabbit', 2],
  ['feel', 'life', '기분 친구', 'face_joy', 3], ['brush', 'life', '치카치카', 'germ', 2], ['dress', 'life', '3D 옷 입히기', 'wear_raincoat', 2], ['bath', 'life', '목욕 놀이', 'duck', 2], ['piano', 'life', '동물 피아노', 'lion', 2],
  ['ganada', 'hangul', '가나다 나뭇잎', 'tree', 2], ['wordmatch', 'hangul', '낱말 짝꿍', 'cat', 2], ['blank', 'hangul', '빠진 글자', 'watermelon', 3],
  ['says', 'english', 'Who Says?', 'cow', 2], ['yesno', 'english', 'Yes or No', 'pig', 2], ['pack', 'english', 'Pack the Bag', 'gift', 2], ['bigsmall', 'english', 'Aa 짝꿍', 'star_yellow', 3], ['abcorder', 'english', 'ABC 순서', 'balloon_blue', 3],
  ['dice', 'number', '주사위 놀이', 'square_red', 2], ['missing', 'number', '숫자 기차', 'rabbit', 3], ['addup', 'number', '모두 몇 개?', 'chick', 3],
  ['home', 'nature', '동물의 집', 'whale', 2], ['half', 'nature', '반쪽 동물', 'panda', 2], ['zoom', 'nature', '크게 보면 누구?', 'giraffe', 2], ['seek', 'nature', '동물 찾기', 'monkey', 2], ['race', 'nature', '동물 달리기', 'turtle', 2], ['dig', 'nature', '공룡 발굴', 'trex', 2],
  ['paint', 'colorshape', '색칠 놀이', 'flower', 2], ['whatcolor', 'colorshape', '무슨 색일까?', 'banana', 2], ['oddcolor', 'colorshape', '다른 색 찾기', 'heart_blue', 2], ['shapefind', 'colorshape', '모양 모두 찾기', 'star_purple', 2], ['build', 'colorshape', '모양 집 짓기', 'square_yellow', 2], ['mix', 'colorshape', '물감 섞기', 'circle_purple', 2], ['pattern', 'colorshape', '색깔 규칙', 'heart_red', 3],
  ['odd', 'think', '다른 하나', 'duck', 2], ['order', 'think', '작은 것부터', 'elephant', 2], ['cups', 'think', '컵 속에 쏙', 'ladybug', 2], ['maze', 'think', '미로 찾기', 'car', 3], ['gone', 'think', '누가 사라졌지?', 'moon', 3], ['nextup', 'think', '다음은 뭘까?', 'cherry', 3],
  ['body', 'life', '코코코 눈!', 'toy_bear', 2], ['doctor', 'life', '병원 놀이', 'dog', 2], ['tidy', 'life', '정리 정돈', 'ball', 2], ['pizza', 'life', '피자 가게', 'cheese', 2], ['traffic', 'life', '신호등 건너기', 'balloon_green', 2],
  /* --- 탭마다 10개씩 더 (2026-12-23). 여섯째 칸은 한 판의 문제 수(안 쓰면 5) --- */
  ['fishing', 'hangul', '글자 낚시', 'fish', 2], ['wordbox', 'hangul', '낱말 선물 상자', 'gift', 2, 3], ['mimic', 'hangul', '깡충깡충 흉내말', 'rabbit', 2], ['xylo', 'hangul', '가나다 실로폰', 'drum', 2, 1], ['rubletter', 'hangul', '쓱쓱 글자 닦기', 'strawberry', 2, 3],
  ['syll', 'hangul', '또박또박 말하기', 'banana', 2], ['sameword', 'hangul', '똑같은 낱말', 'flower', 2], ['opposite', 'hangul', '반대말 놀이', 'balloon_red', 3], ['riddle', 'hangul', '수수께끼', 'umbrella', 3], ['vowel', 'hangul', '아 이 우 입 모양', 'face_joy', 3],
  ['action', 'english', 'Jump! Clap!', 'rabbit', 2], ['rainbow', 'english', 'Rainbow', 'balloon_orange', 2], ['enshape', 'english', 'Shapes', 'triangle_green', 2], ['weather', 'english', 'Weather', 'sun', 2], ['enfeel', 'english', 'Happy or Sad', 'face_sad', 2],
  ['abcblocks', 'english', 'ABC Blocks', 'square_blue', 2, 3], ['monster', 'english', 'Yummy Monster', 'watermelon', 2], ['daynight', 'english', 'Good Night', 'moon', 2, 4], ['where', 'english', 'In, On, Under', 'basket', 3], ['ispy', 'english', 'I Spy Colors', 'lemon', 3],
  ['rocket', 'number', '로켓 발사', 'star_green', 2, 3], ['stairs', 'number', '숫자 계단', 'penguin', 2, 3], ['moreless', 'number', '어느 쪽이 많을까?', 'strawberry', 2], ['fingers', 'number', '손가락 숫자', 'monkey', 2], ['tower', 'number', '블록 쌓기', 'square_green', 2],
  ['phone', 'number', '전화 놀이', 'toy_cat', 2], ['parking', 'number', '숫자 주차', 'car', 3, 3], ['bowling', 'number', '볼링', 'ball', 3], ['samecount', 'number', '똑같은 수', 'tangerine', 3], ['numtrace', 'number', '숫자 따라 쓰기', 'heart_yellow', 3, 3],
  ['mom', 'nature', '엄마 찾기', 'chicken', 2], ['popup', 'nature', '뿅뿅 풀숲', 'mouse', 2, 3], ['photo', 'nature', '찰칵 사진', 'horse', 2], ['catch', 'nature', '나비 잡기', 'butterfly', 2, 3], ['garden', 'nature', '씨앗 키우기', 'corn', 2, 3],
  ['light', 'nature', '손전등 탐험', 'sheep', 2, 3], ['pet', 'nature', '돌봐 주기', 'bone', 2, 3], ['eggwho', 'nature', '누가 태어날까?', 'chick', 2], ['fast', 'nature', '누가 빠를까?', 'snail', 3], ['feature', 'nature', '나는 누구일까?', 'octopus', 3],
  ['fireworks', 'colorshape', '불꽃놀이', 'star_red', 2], ['stamp', 'colorshape', '도장 찍기', 'heart_green', 2, 1], ['sym', 'colorshape', '반쪽 모양', 'heart_purple', 2], ['socks', 'colorshape', '양말 짝 찾기', 'shoes', 2, 3], ['icecream', 'colorshape', '아이스크림 쌓기', 'balloon_purple', 2],
  ['flower', 'colorshape', '나비와 꽃', 'butterfly', 2], ['cookie', 'colorshape', '쿠키 만들기', 'triangle_yellow', 2], ['wall', 'colorshape', '벽 칠하기', 'house', 2, 3], ['shapetrace', 'colorshape', '모양 따라 그리기', 'circle_red', 3, 3], ['simon', 'colorshape', '반짝반짝 따라 하기', 'circle_yellow', 3],
  ['fit', 'think', '크기 짝꿍', 'honey', 2, 3], ['flip', 'think', '거꾸로 선 친구', 'penguin', 2], ['spot', 'think', '어디 있었지?', 'star', 2], ['need', 'think', '뭐가 필요할까?', 'wear_umbrella', 2], ['diff', 'think', '다른 곳 찾기', 'sun', 3],
  ['story', 'think', '무엇이 먼저?', 'chick', 3], ['kind', 'think', '같은 종류 찾기', 'carrot', 3, 3], ['rope', 'think', '줄 따라가기', 'bamboo', 3], ['seesaw', 'think', '시소 놀이', 'cow', 3], ['bridge', 'think', '다리 놓기', 'turtle', 3],
  ['handwash', 'life', '손 씻기', 'germ', 2, 2], ['potty', 'life', '변기 놀이', 'toy_rabbit', 2, 1], ['share', 'life', '나눠 먹기', 'cherry', 2], ['hug', 'life', '토닥토닥', 'face_sad', 2, 3], ['dance', 'life', '신나는 춤', 'monkey', 2, 1],
  ['juice', 'life', '주스 만들기', 'tangerine', 2, 3], ['breath', 'life', '후~ 풍선 불기', 'balloon_yellow', 2, 3], ['slide', 'life', '차례차례 미끄럼틀', 'dino', 2, 3], ['goodnight', 'life', '잘 자요', 'toy_bear', 2, 1], ['safe', 'life', '조심조심', 'face_scared', 3]
].map(([id, cat, name, icon, min, rounds]) => ({ id, cat, name, icon, min, rounds }));
