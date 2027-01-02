import {readTerrain} from './readTerrain';
const mockImage={getGeoKeys:()=>({ProjectedCSTypeGeoKey:3763}),fileDirectory:{},getOrigin:()=>[0,8],getResolution:()=>[2,-2],getWidth:()=>4,getHeight:()=>4,getGDALNoData:()=>-999,readRasters:async({window:[left,top,right,bottom]})=>{const a=[];for(let y=top;y<bottom;y++)for(let x=left;x<right;x++)a.push((x+.5)*2+2*(8-(y+.5)*2));return a;}};
jest.mock('geotiff',()=>({fromArrayBuffer:async()=>({getImage:async()=>mockImage})}));
test('interpolates a shifted site grid at real pixel centres',async()=>{const {v,n}=await readTerrain(new ArrayBuffer(0),[1,1,7,7]);expect(n).toBe(3);for(let y=0;y<n;y++)for(let x=0;x<n;x++)expect(v[y*n+x]).toBeCloseTo((2+x*2)+2*(6-y*2),5);});
