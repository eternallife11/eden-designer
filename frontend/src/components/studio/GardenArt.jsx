import { bboxOf } from "@/design/elements";

// Decorative planting symbols only. Never contribute to species or material counts.
const repeat = (n, fn) => Array.from({length:n}, (_,i) => fn(i));
const hues = ["#427764","#99a546","#618948","#a55463","#558877","#ca753b"];
function rosette(x,y,r,i) {
  return <g key={i} transform={`translate(${x} ${y}) rotate(${i*47}) scale(${r/5})`}>
    <path fill={hues[i%6]} stroke="#365941" strokeWidth=".45" d="M0 0Q-5-6 0-5Q4-5 0 0Q4-6 5-2Q6 2 0 0Q7 2 3 5Q0 6 0 0Q0 7-4 4Q-6 1 0 0Q-7 2-5-2Q-4-5 0 0Z"/>
    <circle r="1.55" fill={i%3 ? "#e1dc8e":"#ffb74f"}/>
  </g>;
}
const turn = i => `rotate(${45*i} 50 50)`;
const polar = (angle,r) => [50+Math.cos(angle)*r,50+Math.sin(angle)*r];
const spiral = t => polar(t*4.5*Math.PI,4+41*t);
// Split each side at its midpoint and inset the wedges to leave paths.
function RadialBeds({triangle}) {
  const corners=triangle?[[50,0],[100,100],[0,100]]:[[0,0],[100,0],[100,100],[0,100]];
  const centre=[50,triangle?200/3:50];
  const mix=(a,b,t)=>a.map((n,i)=>n*(1-t)+b[i]*t);
  const rim=corners.flatMap((a,i)=>[a,mix(a,corners[(i+1)%corners.length],.5)]);
  return <>
    <polygon points={corners.join(" ")} fill="#f2dbb2" stroke="#906446" strokeWidth="1.7"/>
    {rim.map((a,i)=>{
      const b=rim[(i+1)%rim.length], left=mix(a,b,.095), right=mix(a,b,.905);
      const pos=(s,t)=>mix(centre,mix(left,right,s),t);
      return <g key={i}>
        <polygon points={[pos(0,.33),pos(0,.91),pos(1,.91),pos(1,.33)].join(" ")} stroke="#865333" strokeWidth="2.6" fill={i%2?"#aac778":"#7fab81"}/>
        {[[.5,.46],[.26,.64],[.74,.64],[.2,.81],[.51,.81],[.82,.81]].map(([s,t],j)=>rosette(...pos(s,t),triangle?3.5:3.9,i+j))}
      </g>;
    })}
    <circle cx={centre[0]} cy={centre[1]} r="8" fill="#728c50" stroke="#885134" strokeWidth="2"/>
    {rosette(...centre,6,5)}
  </>;
}
/**
 * Rectangular keyhole bed: the entrance path stays about 0.6 m wide and reaches the centre whatever the bed's size,
 * and the worm basket stays a round 0.7 m. m is the bed size in metres; the drawing is stretched to it.
 */
function RectKeyhole({m={w:4,h:3},basket=true}) {
  const W=Math.max(m.w,0.5),H=Math.max(m.h,0.5),gx=Math.min(0.6,W/3)/W*100,cx=50,cy=50,rx=Math.min(0.35,W/4)/W*100,ry=Math.min(0.35,H/4)/H*100;
  const bed=`M2 2H98V98H${cx+gx/2}V${cy+ry}H${cx-gx/2}V98H2Z`;
  return <>
    <path d={bed} fill="#abc17f" stroke="#805539" strokeWidth="2" vectorEffect="non-scaling-stroke"/>
    {repeat(18,i=>{const a=(i/18)*2*Math.PI,x=50+Math.cos(a)*32,y=50+Math.sin(a)*30;return Math.abs(x-50)<gx&&y>50?null:rosette(x,y,4.2,i);})}
    {repeat(10,i=>{const x=10+(i%5)*20,y=i<5?12:88;return Math.abs(x-50)<gx&&y>50?null:rosette(x,y,4,i+3);})}
    <rect x={cx-gx/2} y={cy} width={gx} height={49} fill="#e2cfa6"/>
    {basket && <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#a36d49" stroke="#614130" strokeDasharray="2 1" data-basket="1"/>}
  </>;
}
export function GardenArt({type,m,basket=true,...props}) {
  return <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" {...props}>
    {type==="keyhole_rect" ? <RectKeyhole m={m} basket={basket}/> : type==="raised_triangle" || type==="raised_rectangle" ? <RadialBeds triangle={type==="raised_triangle"}/> :
      type==="raised_bed" ? <>
        <rect x="3" y="2" width="94" height="96" fill="#afd085" stroke="#885239" strokeWidth="4"/>
        {repeat(12,i=><g key={i} transform={`translate(${i%2?70:30} ${10+Math.floor(i/2)*16}) scale(2.6 1)`}>{rosette(0,0,6,i)}</g>)}
      </> :
      type==="greenhouse" || type==="potager" ? <rect x="1" y="1" width="98" height="98" rx="3" fill={type==="potager"?"#f6deb3":"#d2ebe2"} stroke="#447164" strokeWidth="2"/> :
      <circle cx="50" cy="50" r="49" fill="#f5e1bc" stroke="#8d693e" strokeWidth="1.5"/>}
    {type==="bird_bath" && <><circle cx="50" cy="50" r="42" fill="#bd8970" stroke="#73583e" strokeWidth="3"/><circle cx="50" cy="50" r="35" fill="#99d0c9" stroke="#558b83"/><path d="M25 55Q41 66 58 59M45 39Q60 47 73 38" stroke="#ddf4de" strokeWidth="3" fill="none"/><ellipse cx="71" cy="66" rx="10" ry="6" fill="#b2a18a"/>{rosette(19,24,8,0)}</>}
    {type==="frog_refuge" && <><circle cx="50" cy="50" r="46" fill="#a5b989"/>{[0,1,2].map(i=><g key={i} transform={`rotate(-28 50 50) translate(0 ${i*14})`}><rect x="20" y="24" width={55-i*5} height="13" rx="6" fill="#98724e" stroke="#6a503d"/><ellipse cx="23" cy="30" rx="4" ry="6" fill="#d6b382"/><path d="M33 28l26 2" stroke="#c09769"/></g>)}{rosette(73,64,12,0)}{rosette(28,74,10,2)}</>}
    {type==="wildlife_pool" && <><path d="M12 47Q17 12 54 17T90 51Q88 75 66 80T28 77Q7 70 12 47Z" fill="#86bfb3" stroke="#66825e" strokeWidth="3"/><path d="M22 46Q37 28 53 32M42 60Q56 67 72 53" stroke="#badfd0" fill="none" strokeWidth="2"/>{[0,1,2,3,4].map(i=><ellipse key={i} cx={22+i*10} cy={71+i*2} rx="6" ry="4" fill="#c4b392" stroke="#968772"/>)}{rosette(74,29,11,0)}{rosette(83,39,9,2)}</>}
    {(type==="mandala"||type==="raised_mandala") && <>
      {repeat(8,i=><g key={i} transform={turn(i)}>
        <path d="M50 37 Q29 14 50 4 Q71 14 50 37Z" fill={i%2?"#b2c680":"#83ad87"} stroke={type==="mandala"?"#446446":"#8c5231"} strokeWidth={type==="mandala"?1:2.4}/>
        <path d="M50 33V9" stroke="#f2da9c" strokeWidth="1.6"/>
        {[[50,11],[45,18],[55,18],[47,25],[53,25],[50,31]].map(([x,y],j)=>rosette(x,y,j===5?2:3.5,i*6+j+i))}
        <path d="M63 12L67 8L68 14Z" fill="#ae633e"/>
      </g>)}
      <circle cx="50" cy="50" r="10" fill="#577b55" stroke="#926739"/>{rosette(50,50,8,5)}
    </>}
    {type==="herb_spiral" && <>
      <circle cx="50" cy="50" r="46" fill="#bac78b"/>
      <polyline points={repeat(140,i=>spiral(i/139).join(",")).join(" ")} fill="none" stroke="#966b47" strokeWidth="4" strokeLinecap="round"/>
      <polyline points={repeat(140,i=>spiral(i/139).join(",")).join(" ")} fill="none" stroke="#edce99" strokeDasharray="4 1" strokeWidth="3"/>
      {repeat(35,i=>{const t=Math.sqrt((i+1)/36);return rosette(...polar(t*4.5*Math.PI,41*t-5),5,i)})}
    </>}
    {type==="keyhole" && <>
      <path d="M38 94 A46 46 0 1 1 62 94 L58 64 A16 16 0 1 0 42 64Z" fill="#abc17f" stroke="#805539" strokeWidth="2"/>
      {repeat(3,j=><g key={j}>{repeat(12+j*6,i=>rosette(...polar(2+i*5.42/(11+j*6),22+j*9.5),4.4,i+j))}</g>)}
      {basket ? <circle cx="50" cy="50" r="9" fill="#a36d49" stroke="#614130" strokeDasharray="2 1" data-basket="1"/> : rosette(50,50,6,1)}
    </>}
    {type==="potager" && <>
      {repeat(4,i=><g key={i} transform={turn(i*2)}>
        <path d="M6 6H45V34Q36 36 34 45H6Z" fill="#abc287" stroke="#805539" strokeWidth="1.5"/>
        {repeat(15,j=>rosette(12+j%4*9,12+Math.floor(j/4)*9,4.3,i+Math.floor(j/4)))}
      </g>)}
      <circle cx="50" cy="50" r="10" fill="#608d72"/>{rosette(50,50,8,3)}
    </>}
    {type==="greenhouse" && <>
      {repeat(2,i=><g key={i} transform={turn(i*4)}><rect x="8" y="7" width="31" height="86" fill="#acc786"/>
        {repeat(14,j=>rosette(16+j%2*15,14+Math.floor(j/2)*12,5.5,j))}</g>)}
      <path d="M1 1H50V99H1Z" fill="#94caca" opacity=".42"/>
      <path d="M50 1V99M1 25H99M1 50H99M1 75H99M1 1L50 14L99 1M1 99L50 86L99 99" stroke="#386b71" strokeWidth="1.6" fill="none"/>
    </>}
  </svg>;
}
export function GardenFootprint({el,unit=0.1,selected,label,labelAt,...events}) {
  const {x,y,w,h}=bboxOf(el), cx=x+w/2,cy=y+h/2;
  return <g {...events}><g transform={`rotate(${el.rotation||0} ${cx} ${cy})`}>
    <GardenArt x={x} y={y} width={w} height={h} type={el.type} m={{w,h}} basket={el.basket!==false}/>
    {el.type==="raised_triangle" && (el.fenced||selected) && <polygon points={[[cx,y],[x+w,y+h],[x,y+h]].join(" ")} stroke={selected?"#bf5836":"#6d5a45"} strokeWidth={selected?unit*2:.15} strokeDasharray={el.fenced?".8 .5":undefined} fill="none"/>}
    {el.type!=="raised_triangle" && el.fenced && <rect x={x-.4} y={y-.4} width={w+.8} height={h+.8} rx={el.r?el.r+.4:0} fill="none" stroke="#6d5a45" strokeWidth=".15" strokeDasharray=".8 .5"/>}
    {el.type!=="raised_triangle" && selected && <rect x={x} y={y} width={w} height={h} rx={el.r||0} fill="none" stroke="#bf5836" strokeWidth={unit*2}/>}
  </g>{label && <text x={labelAt?labelAt.x:cx} y={labelAt?labelAt.y:y-unit*5} fontSize={unit*12} textAnchor="middle" fill="#283f31" stroke="#f4f1e6" strokeWidth={unit*3} paintOrder="stroke" pointerEvents={labelAt?.inside?"none":undefined}>{label}</text>}</g>;
}
