// Extract the actual compositor runs, including alignment and maximum width.
import {buildSync, stop} from 'esbuild';
import {createRequire} from 'node:module';
const {SHEET,separateInk}=new Function('require','module',buildSync({
  entryPoints:['src/geometry/prints.ts'],bundle:true,platform:'node',format:'cjs',write:false,logLevel:'silent',
}).outputFiles[0].text+';return module.exports')(createRequire(import.meta.url),{});
stop();
const signs={};
for(const key of ['ubahn', 'wc', 'damen', 'herren', 'apricot', 'berry', 'roll', 'apple', 'cabin', 'mediumCase', 'largeCase', 'karlsplatz', 'stephansplatz', 'herrengasse', 'museumsquartier', 'volkstheater', 'stubentor', 'schottentor', 'rathaus', 'opernpassage', 'operCafe', 'operKangal', 'damenDoor', 'herrenDoor','domBox','escalatorStop']){
  const [w,h,draw]=SHEET[key], rects=[], runs=[];
  const ctx=new Proxy({fillRect(...args){rects.push([this.fillStyle,...args])}},{get:(t,k)=>t[k]??(()=>{})});
  separateInk.set(ctx,(...args)=>runs.push(args));
  draw(ctx,w,h);
  signs[key]={w,h,rects,runs};
}
console.log(JSON.stringify(signs));
