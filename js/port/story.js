// Cảng AVION: gộp chữ truyện của các chương (story1.js … story6.js). Mã nguồn đọc truyện đều qua đây.
import * as A from './story1.js';
import * as B from './story2.js';
import * as C from './story3.js';
import * as D from './story4.js';
import * as E from './story5.js';
import * as F from './story6.js';

export const OPENING = A.OPENING, CARD = A.CARD, BOARD = A.BOARD;
export const NAMES = { ...A.NAMES, ...B.NAMES, ...C.NAMES, ...D.NAMES, ...E.NAMES, ...F.NAMES };
export const SCENES = [...A.SCENES, ...B.SCENES, ...C.SCENES, ...D.SCENES, ...E.SCENES, ...F.SCENES];
export const LETTERS = { ...A.LETTERS, ...B.LETTERS, ...C.LETTERS, ...D.LETTERS, ...E.LETTERS, ...F.LETTERS };
export const PUZZLES = { ...A.PUZZLES, ...B.PUZZLES, ...C.PUZZLES, ...D.PUZZLES, ...E.PUZZLES, ...F.PUZZLES };
export const VOICES = [...A.VOICES, ...B.VOICES, ...C.VOICES, ...D.VOICES, ...E.VOICES, ...F.VOICES];
export const SAYS = [...A.SAYS, ...B.SAYS, ...C.SAYS, ...D.SAYS, ...E.SAYS, ...F.SAYS];
export const SIDES = [...A.SIDES, ...B.SIDES, ...C.SIDES, ...D.SIDES, ...E.SIDES, ...F.SIDES];
export const ITEMS = [...A.ITEMS, ...B.ITEMS, ...C.ITEMS, ...D.ITEMS, ...E.ITEMS, ...F.ITEMS];
export const RECAP = [...A.RECAP, ...B.RECAP, ...C.RECAP, ...D.RECAP, ...E.RECAP, ...F.RECAP];
export const SNIPS = [...A.SNIPS, ...B.SNIPS, ...C.SNIPS, ...D.SNIPS, ...E.SNIPS, ...F.SNIPS];
// câu tán gẫu: người mới có câu riêng; người cũ có thêm câu của chương sau khi đã tới chương đó
export const chatsFor = (who, ch2, ch3, ch4, ch5, ch6) => [...(A.CHATS[who] || B.CHATS[who] || C.CHATS[who] || D.CHATS[who] || E.CHATS[who] || []), ...(ch2 ? B.MORE_CHATS[who] || [] : []), ...(ch3 ? C.MORE_CHATS[who] || [] : []), ...(ch4 ? D.MORE_CHATS[who] || [] : []), ...(ch5 ? E.MORE_CHATS[who] || [] : []), ...(ch6 ? F.MORE_CHATS[who] || [] : [])];
export const CASE_TAGS = E.CASE_TAGS;
export const CREW = D.CREW;
export const PRIVATE = { ...B.PRIVATE, ...C.PRIVATE, ...D.PRIVATE, ...E.PRIVATE, ...F.PRIVATE };
export const chOfPuzzle = id => ({ m: 6, e: 5, k: 4, h: 3, q: 2 })[id[0]] || 1;
export const NIGHT = F.NIGHT, BOARDS = [{ ch: 1, ...A.BOARD, right: A.BOARD.right.map(r => r[0]), noise: A.BOARD.noise.map(r => r[0]) }, ...F.BOARDS], HELLO = F.HELLO, BOOK_SAY = F.BOOK_SAY;
