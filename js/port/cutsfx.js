// Tiếng cho 46 cắt cảnh, khớp với hình trong cuts*.js (cột Âm thanh của thiet-ke-game/cat-canh.md).
// Mỗi dòng: [giây, tên trong sound.S, tham số]. Chỉ hiệu ứng; nhạc nền do người dùng tự thêm.
const each = (name, times, arg) => times.map(t => [t, name, arg]);
const run = (name, from, step, n, arg) => Array.from({ length: n }, (_, i) => [+(from + step * i).toFixed(2), name, arg]);

export const CUTSFX = {
  // chương 1
  '1.0': [[0, 'engineAway', 4.5], [4.4, 'chime'], [5.4, 'thud'], [5.8, 'wind', 3.2], [6, 'steps', 4], [9.5, 'wind', 3], [10.5, 'steps', 2], [11.4, 'pip'], [13.1, 'paper'], [13.9, 'brick'], [14.7, 'paper'], [15.5, 'brick'], [16.3, 'paper'], [17, 'chime'], [18.4, 'thud'], [19.35, 'thud'], [20.3, 'thud'], [21.25, 'thud'], [22.2, 'chime'], [23.6, 'lampOn'], [24, 'steps', 5], [25.2, 'windchime'], [26.6, 'fanfare']],
  '1.1': [[0, 'engineIdle', 3.8], [.8, 'door'], [1.8, 'steps', 4], [4, 'engineAway', 4], [8, 'engineAway', 3.8], [11.8, 'wind', 3.8]],
  '1.2': [[0, 'broom'], [1.5, 'broom']],
  '1.3': [[0, 'paper'], [1.8, 'windchime']],
  '1.4': [[.4, 'pencil'], [1.7, 'pencil']],
  '1.5': [[.1, 'rattle'], [1, 'creak'], [1.8, 'thud']],
  '1.6': [[.1, 'pour'], [1.2, 'clink'], [1.8, 'paper']],
  '1.7': [[1.5, 'scissors'], [1.9, 'applause', 1.5], [3.4, 'lampOn'], [3.7, 'chime'], [7, 'applause', 2.8]],
  // chương 2
  '2.1': [[.2, 'radio', 1.2]],
  '2.2': [...[0, 1, 2, 3, 4].map(i => [i, 'tickv', .4 + i * .45]), [4.8, 'paperFall']],
  '2.3': [[0, 'water', 5.6], [2.6, 'creak'], [3, 'clank'], [3.3, 'paper']],
  '2.4': [[0, 'wind', 3]],
  '2.5': each('scratch', [.2, .9, 1.6, 2.3]),
  '2.6': [[0, 'crickets', 3], [2.1, 'lull', 4]],
  '2.7': [[0, 'wind', 3]],
  '2.8': [...run('tickv', 0, 1, 4, 1.4), ...run('heart', 4, 1, 12), [4.4, 'radio', 3.4], [8, 'tune'], [9.2, 'radio', 3.6], [10.5, 'chime'], [13.2, 'radio', 3.2], [16.6, 'hush'], [17, 'thud']],
  // chương 3
  '3.1': [[0, 'water', 7.8], [2.4, 'thud'], [4.6, 'thud'], [6.8, 'guitar', 392]],
  '3.2': [[.2, 'cup'], [.9, 'cup']],
  '3.3': [330, 392, 440, 523, 440, 392, 330, 294].map((f, i) => [+(.1 + i * .3).toFixed(2), 'guitar', f]), // tám nhịp rồi dừng
  '3.4': each('birds', [.3, 1.9]),
  '3.5': [[.2, 'paperFall'], [1.5, 'paper']],
  '3.6': [[0, 'pip'], [.8, 'sweep'], [3.2, 'hush'], [3.6, 'parrot']],
  '3.7': [[1.2, 'paper'], [2.4, 'guitar', 330]],
  '3.8': [[0, 'crowd', 7], ...run('lampOn', .3, .7, 4), [4, 'hum', 3.4], [4.4, 'guitar', 392], [5, 'guitar', 440], [5.6, 'guitar', 523], [7.4, 'wind', 4], [8.2, 'crowd', 3], [11.5, 'hush'], [11.6, 'engineIdle', 3.2]],
  // chương 4
  '4.1': [[.2, 'pencil'], [1, 'pencil'], [2.4, 'eraser']],
  '4.2': [[2.6, 'clank'], [2.6, 'thud']],
  '4.3': [[.2, 'radio', 3], [3.4, 'rewind'], [4.4, 'radio', 1.6], [6.1, 'switch'], [6.2, 'hush']],
  '4.4': [[.8, 'powerOff'], [3.6, 'crank'], [4.4, 'crank'], [5.2, 'crank'], [6.4, 'lampOn']],
  '4.5': each('switch', [.3, 1, 2.3, 3.6]),
  '4.6': [[.4, 'paper'], [1.4, 'paper'], [2.4, 'paper'], [4, 'switch']],
  '4.7': [...run('lampOn', .3, .5, 7), [4, 'prop', 4.2], [8, 'engineNear', 2.4], [10.2, 'engineAway', 4], [10.4, 'whoosh'], [11.8, 'radio', 2.4]],
  '4.8': [[0, 'choke', 5], [5, 'engineAway', 1.6], [6.6, 'switch'], [7.8, 'switch'], [8.6, 'hush'], [10, 'breath'], ...run('heart', 11, 1.2, 4), [15.4, 'thud'], [17, 'wind', 3]],
  // chương 5
  '5.1': [[.1, 'beeps'], [.9, 'beeps'], [2.3, 'clink']],
  '5.2': [[1.4, 'whoosh'], [2.4, 'stamp']],
  '5.3': [[.2, 'paperFall'], [1.5, 'paper'], [2.5, 'paper'], [4.8, 'breath']],
  '5.4': run('lull', .4, .65, 9).map(([t, n], i) => [t, n, i]), // bài ru chín nhịp
  '5.5': [[.2, 'pencil'], [.7, 'pencil'], [1.4, 'pencil'], [2, 'pencil']],
  '5.6': [[.4, 'match'], [1, 'lampOn'], [2, 'radio', 1.2], [3.2, 'tune']],
  '5.7': [[.3, 'engineIdle', 4.8], [5, 'engineAway', 5.5], [11.8, 'hush'], [12, 'heart'], [18.5, 'radio', 1.2], [20, 'voice', 175], [22, 'voice', 175]],
  // chương 6
  '6.1': each('paper', [.2, 1.2, 2.2]),
  '6.2': [[.2, 'guitar', 392], [2.2, 'guitar', 587], [2.3, 'chime']],
  '6.3': [[0, 'whisper', 7.6], ...run('lampOn', .4, 1.4, 4), [6, 'chime']],
  '6.4': [...each('tickv', [.4, 1.4, 2.4], 1.4), [3.6, 'thud'], [5.4, 'tune'], [11.2, 'radio', 2], [18, 'voice', 180], [19.1, 'voice', 260], [20.2, 'voice', 330], [21.3, 'voice', 220], [22.4, 'voice', 300], [23, 'whisper', 2]],
  '6.5': [[.4, 'prop', 2], [2.4, 'radio', 3], [6, 'engineNear', 6.5], [12.9, 'touchdown'], [13.8, 'brake'], [14.6, 'engineAway', 3.5], [19, 'steps', 5], [22, 'applause', 3]],
  '6.6': run('broom', .8, 1.6, 6),
  '6.7': [[.5, 'match'], [2, 'match'], [3.5, 'match'], [5, 'match'], [6.4, 'steps', 14], [12.6, 'lampOn'], ...run('lampOn', 13.4, 1, 5), [18.4, 'chime']],
  '6.8': [[.3, 'engineNear', 5.5], [5.8, 'brake'], [6.4, 'door'], [7.5, 'chime'], [8, 'birds'], [13, 'wind', 6], [13.6, 'crowd', 5]],
};
// [giây, tên, tham số] đã xếp theo thời gian
export const sfxFor = (id, own = []) => [...(CUTSFX[id] || own)].sort((a, b) => a[0] - b[0]);
