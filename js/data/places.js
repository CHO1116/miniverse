/**
 * 장소 목록. 첫 화면과 각 장소가 함께 쓴다.
 * 장소별 자세한 정보(물건 위치, 미니게임)는 각 장소 폴더의 place.js에 있다.
 * place.js는 three.js를 불러오지 않는 순수 데이터라서 첫 화면이 가볍다.
 */
import school from '../../school/place.js';

export const PLACES = [
  school,
  { id: 'beach', name: '바닷가', emoji: '🏖️', path: 'beach/', desc: '파도 소리가 들리는 모래사장.', ready: false, items: [] },
];

export const placeById = id => PLACES.find(p => p.id === id);
