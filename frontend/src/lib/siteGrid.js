import proj4 from "proj4";
import { DGT_WMS } from "./dgtAerial";
export const CRS="EPSG:3763";
export const projection="+proj=tmerc +lat_0=39.66825833333333 +lon_0=-8.133108333333333 +k=1 +x_0=0 +y_0=0 +ellps=GRS80 +units=m +no_defs";
export const credit="Fonte: Direção-Geral do Território (DGT) · Ortofotos 2025 · CC BY 4.0 · cropped and resampled";
export const projected=p=>proj4("EPSG:4326",projection,p);
export const geographic=p=>proj4(projection,"EPSG:4326",p);
export function siteGrid(lon,lat,width){
 if(!(lon>=-9.6&&lon<=-6.1&&lat>=36.9&&lat<=42.2&&width>=50&&width<=2000))throw Error("Choose a mainland Portugal location and 50–2000 m width.");
 const [x,y]=projected([lon,lat]);return {crs:CRS,bounds:[x-width/2,y-width/2,x+width/2,y+width/2],north:"grid",credit};
}
export function worldFile(map){const [w,s,e,n]=map.geo.bounds,dx=(e-w)/map.w,dy=(n-s)/map.h;return [dx,0,0,-dy,w+dx/2,n-dy/2].join("\n")+"\n";}
export function aerialURL(geo,size){return DGT_WMS+"?"+new URLSearchParams({service:"WMS",version:"1.3.0",request:"GetMap",layers:"Ortos2025-RGB",styles:"",format:"image/jpeg",crs:CRS,width:size,height:size,bbox:geo.bounds.join(",")});}
export function designFeatures(sc,map,wgs){
 const [west,,,north]=map.geo.bounds;
 const point=([x,y])=>wgs?geographic([west+x,north-y]):[west+x,north-y];
 const feature=(type,coordinates,e)=>({type:"Feature",properties:{name:e.name||e.speciesKey||e.id,type:e.type||"row"},geometry:{type,coordinates}});
 const features=[...(sc.rows||[]).map(r=>feature("LineString",r.points.map(point),r)),...(sc.plants||[]).map(p=>feature("Point",point([p.x,p.y]),{...p,type:"plant"}))];
 for(const e of sc.elements||[]){
 if(e.points){features.push(feature("LineString",e.points.map(point),e));continue;}
 const cx=e.r?e.x:e.x+e.w/2,cy=e.r?e.y:e.y+e.h/2,a=(e.rotation||0)*Math.PI/180;
 const corners=e.r?Array.from({length:48},(_,i)=>[e.r*Math.cos(i*Math.PI/24),e.r*Math.sin(i*Math.PI/24)]):e.type==="raised_triangle"?[[0,-e.h/2],[e.w/2,e.h/2],[-e.w/2,e.h/2]]:[[-e.w/2,-e.h/2],[e.w/2,-e.h/2],[e.w/2,e.h/2],[-e.w/2,e.h/2]];
 const ring=corners.map(([x,y])=>point([cx+x*Math.cos(a)-y*Math.sin(a),cy+x*Math.sin(a)+y*Math.cos(a)]));features.push(feature("Polygon",[[...ring,ring[0]]],e));}
 return {type:"FeatureCollection",attribution:credit,...(!wgs&&{crs:{type:"name",properties:{name:CRS}}}),features};
}
