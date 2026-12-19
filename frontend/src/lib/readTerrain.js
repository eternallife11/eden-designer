import {fromArrayBuffer} from "geotiff";
export async function readTerrain(buffer,bounds){const im=await (await fromArrayBuffer(buffer)).getImage();
 if(im.getGeoKeys()?.ProjectedCSTypeGeoKey!==3763||im.fileDirectory.ModelTransformation)throw Error("Import a north-up EPSG:3763 DGT MDT GeoTIFF.");
 const [ox,oy]=im.getOrigin(),[rx,ry]=im.getResolution(),[w,s,e,north]=bounds;
 if(Math.abs(rx-2)>.01||Math.abs(ry+2)>.01)throw Error("Choose the DGT 2 m MDT.");
 const left=Math.max(0,Math.floor((w-ox)/rx)),top=Math.max(0,Math.floor((north-oy)/ry)),right=Math.min(im.getWidth(),Math.ceil((e-ox)/rx)),bottom=Math.min(im.getHeight(),Math.ceil((s-oy)/ry));
 if(right<=left||bottom<=top)throw Error("The tile does not overlap this site.");
 const a=await im.readRasters({window:[left,top,right,bottom],samples:[0],interleave:true}),nd=im.getGDALNoData(),n=Math.max(2,Math.round((e-w)/2)),step=(e-w)/n,v=new Float32Array(n*n).fill(NaN);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=Math.floor((w+(x+.5)*step-ox)/rx)-left,Y=Math.floor((north-(y+.5)*step-oy)/ry)-top;if(X<0||X>=right-left||Y<0||Y>=bottom-top)continue;const z=a[Y*(right-left)+X];if(z!==nd&&Number.isFinite(z))v[y*n+x]=z;}
 if(!v.some(Number.isFinite))throw Error("No elevation samples inside this site.");
return {v,n,step};
}
