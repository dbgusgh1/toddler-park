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
  ['feel', 'life', '기분 친구', 'face_joy', 3], ['brush', 'life', '치카치카', 'germ', 2], ['dress', 'life', '3D 옷 입히기', 'wear_raincoat', 2], ['bath', 'life', '목욕 놀이', 'duck', 2], ['piano', 'life', '동물 피아노', 'lion', 2]
].map(([id, cat, name, icon, min]) => ({ id, cat, name, icon, min }));
