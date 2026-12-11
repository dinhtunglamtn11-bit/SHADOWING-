// Vẻ mặt gán tay cho từng câu thoại (413 câu). Khóa là mã băm của "ai|câu"; câu không có trong danh sách là mặt thường.
// h vui · s buồn · p hoảng · c khóc · f quyết tâm (ba vẻ sau của Lame)
export const hashLine = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const TAGS = {
  happy: 'mskevu fcp6c 17sfni2 u31fw i6v8iy fpn3yr co84es 10q014m rqg9mk 8votcm esige2 34dlys 1o7n1rj ncg86z 170znf8 1uh52wa 2q5zjk 9ii291 1auijts 18tk4lx 16wwdw4 xo8oji cb3bj0 ezovzt y8xzxc 1h6i6i3 1kn8w6i twg1ws 9tmb24 18mgzn9 1d4348n muriye 15v67su 1oj5m01 p42rml x8xhkb 1fe6fgw 1n6g7fv 1uyc6ao 83chlt 1cyqn0x 1sx7uv7 illyaf e29rvp 1jqxgwu 1j4tp4m 16cehhv 1veqkix 1xco1la cc1flv 1bppj2l 3g0fwj 1eyq955 6i7x6i dt5irn 1sb188u mloevq 15cpew ilkm71 rt8eay 11sb86d 16d7dxh b6s5la hjir6i 14yhp71',
  sad: '86n80j 9qhvyq stl7al 16qj1pg 1lxf02i hlv0v8 1sjn8w5 6hq756 b7j7r5 6y4ch9 1sjiq3j vnlky 1nhc5tu 3xd8eq 1od26sr 2dx977 cr8fy5 1w6ycx4 1kkf6ar 1t6ycqg 1qy5i9 13xbzny kz4a3s y6chjp i6v6oh 12pqliz 14jkgag 16a8e5w vx6mgu 2nd92a 101mgg8 a7t21p zzkx5c nm0jtp 7x7m4f 8k8fpf ejqgc 2k0l1 er7wte bvim4g aoxnnm 9gii0y 44j66c hn1f44 ffjtj7 qsurdf 1uyg51f 1umtz1e 3zu7dx 1nt760a 103nu9r 794xqa 2o0rsl s59x1u 1x44fuq d64jyc 1krj5df 1oqalg4 1lzy4to 1klt1kb hvctyf wbjud8 1te7dn5 wnqlrt 13pnwet d2kiyw phvf38 mnnu2o 11izlb wu0z3s 90ldkg 2byq70',
  panic: '101z6q8 1nnshzl ddafux 1clt1u1 15dpyq0 1ad21ky',
  cry: 'ka42n7 z0mus7 1c3tv70',
  firm: 'epmpns 1p9bwot m7jqsq 1fwjh6k 4pggcf',
};
const MOODS = new Map(Object.entries(TAGS).flatMap(([m, list]) => list.split(' ').map(h => [h, m])));
export const TAGGED = MOODS.size;
export const moodOf = (who, text) => MOODS.get(hashLine(who + '|' + text)) || 'normal';
