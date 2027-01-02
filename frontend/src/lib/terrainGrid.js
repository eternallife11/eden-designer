// Pixel-centred regular grid in Studio metres, with y increasing south.
export function deriveTerrain(values,n,step,interval){
 const valid=v=>Number.isFinite(v);
 const lines=[],flow=[],shade=new Uint8ClampedArray(n*n*4),next=new Int32Array(n*n).fill(-1),area=new Uint32Array(n*n).fill(1),order=[];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const i=y*n+x,z=values[i];if(!valid(z))continue;order.push(i);
 let gradient=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
 const X=x+dx,Y=y+dy;if((!dx&&!dy)||X<0||Y<0||X>=n||Y>=n)continue;
 const j=Y*n+X,g=(z-values[j])/(step*Math.hypot(dx,dy));if(g>gradient){gradient=g;next[i]=j;}}
 shade.set([110,72,31,Math.round(190*Math.min(1,Math.atan(gradient)/(Math.PI/4)))],i*4);
 if(x+1>=n||y+1>=n)continue;
 const h=[z,values[i+1],values[i+n+1],values[i+n]];if(!h.every(valid))continue;
 const corners=[[x+.5,y+.5],[x+1.5,y+.5],[x+1.5,y+1.5],[x+.5,y+1.5]];
 for(let level=Math.ceil(Math.min(...h)/interval)*interval;level<Math.max(...h);level+=interval){
 const hits=[];for(let k=0;k<4;k++){const j=(k+1)%4;if((h[k]>level)===(h[j]>level))continue;
 const t=(level-h[k])/(h[j]-h[k]);hits.push(corners[k].map((a,d)=>(a+t*(corners[j][d]-a))*step));}
 if(hits.length===4&&(h[0]-level)*(h[2]-level)<(h[1]-level)*(h[3]-level))hits.push(hits.shift());
 for(let k=1;k<hits.length;k+=2){if(lines.length>=150000)throw Error("Too many contours. Choose a smaller site or larger interval.");lines.push([level,hits[k-1],hits[k]]);}
 }}
 order.sort((a,b)=>values[b]-values[a]);for(const i of order){const j=next[i];if(j<0)continue;area[j]+=area[i];if(area[i]>=Math.max(8,n*n/200))flow.push([[((i%n)+.5)*step,(Math.floor(i/n)+.5)*step],[((j%n)+.5)*step,(Math.floor(j/n)+.5)*step]]);}
 return {lines,flow,shade};
}
