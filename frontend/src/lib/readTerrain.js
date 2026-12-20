import {fromArrayBuffer} from "geotiff";

/** Sample elevation at site-grid pixel centres, preserving the GeoTIFF's own pixel alignment. */
export async function readTerrain(buffer,bounds){
 const im=await (await fromArrayBuffer(buffer)).getImage();
 if(im.getGeoKeys()?.ProjectedCSTypeGeoKey!==3763||im.fileDirectory.ModelTransformation)throw Error("Import a north-up EPSG:3763 DGT MDT GeoTIFF.");
 const [ox,oy]=im.getOrigin(),[rx,ry]=im.getResolution(),[w,s,e,north]=bounds;
 if(Math.abs(rx-2)>.01||Math.abs(ry+2)>.01)throw Error("Choose the DGT 2 m MDT.");
 const left=Math.max(0,Math.floor((w-ox)/rx)-1),top=Math.max(0,Math.floor((north-oy)/ry)-1),right=Math.min(im.getWidth(),Math.ceil((e-ox)/rx)+1),bottom=Math.min(im.getHeight(),Math.ceil((s-oy)/ry)+1);
 if(right<=left||bottom<=top)throw Error("The tile does not overlap this site.");
 const a=await im.readRasters({window:[left,top,right,bottom],samples:[0],interleave:true}),nd=im.getGDALNoData(),n=Math.max(2,Math.round((e-w)/2)),step=(e-w)/n,v=new Float32Array(n*n).fill(NaN), width=right-left,height=bottom-top;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const col=(w+(x+.5)*step-ox)/rx-.5-left,row=(north-(y+.5)*step-oy)/ry-.5-top;
  const x0=Math.floor(col),y0=Math.floor(row),fx=col-x0,fy=row-y0;
  let value=0,ok=true;
  for(const [dx,dy,weight] of [[0,0,(1-fx)*(1-fy)],[1,0,fx*(1-fy)],[0,1,(1-fx)*fy],[1,1,fx*fy]]){
   if(weight<1e-10)continue;
   const X=x0+dx,Y=y0+dy,z=a[Y*width+X];
   if(X<0||X>=width||Y<0||Y>=height||z===nd||!Number.isFinite(z)){ok=false;break;}
   value+=weight*z;
  }
  if(ok)v[y*n+x]=value;
 }
 if(!v.some(Number.isFinite))throw Error("No elevation samples inside this site.");
 return {v,n,step};
}
