// 走一圈拍几张：node cubes/scripts/tour.mjs <场景> [file] → cubes/shots/<场景>/s.jpg、intro.jpg
import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const js = `await ev('__G.over();__G.sim(300);document.body.classList.add("in");1'); await shot('intro.jpg'); await ev('document.body.classList.remove("in");1'); await shot('t0.jpg');
const go=async(i,h,n,m)=>{await ev('__G.setMood("'+(m||'')+'"||__G.CFG.mood);__G.fly(...__G.ZONES['+i+'].start,'+h+');__G.sim(300);1'); await mouse('mouseMoved',800,450); await ev('__G.sim(60)'); await shot(n)}; const M=await ev('__G.CFG.moods.map(m=>m.id)');
await go(0,5.4,'t1.jpg'); await go(9,10,'t2.jpg'); await go(15,15,'t3.jpg'); await go(5,8,'t4.jpg',M[3]); await ev('__G.setMood(__G.CFG.mood);__G.enter(__G.POOLS[5]);__G.sim(250);1'); await mouse('mouseMoved',760,470); await ev('__G.sim(40)'); await shot('t5.jpg');`;
const id = process.argv[2] || 'fens'; spawnSync(process.execPath, [fileURLToPath(new URL('./look.mjs', import.meta.url)), id, '', 'full=1', 'noperf=1', 'ui=1', 'size=1570x880', 'out=tour', ...(process.argv[3] ? ['file=1'] : []), 'js=' + js], { stdio: 'inherit' });
spawnSync('python', ['-I', '-c', `import sys;from PIL import Image
d=sys.argv[1];im=Image.new('RGB',(1920,1080))
for i in range(6): im.paste(Image.open(d+'t%d.jpg'%i).resize((960,538) if 0 else (640,359)),(i%3*640,i//3*360))
im.crop((0,0,1920,720)).save(d+'s.jpg',quality=92)`, fileURLToPath(new URL(`../shots/${id}/`, import.meta.url))], { stdio: 'inherit' });
