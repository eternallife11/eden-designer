import {siteGrid,projected,geographic,worldFile,designFeatures} from "./siteGrid";
import {deriveTerrain} from "./terrainGrid";
test("PT-TM06 grid centre and pixel-centre world file",()=>{
 const p=[-8.41,40.21],grid=siteGrid(...p,256),[x,y]=projected(p);
 expect(geographic([x,y])[0]).toBeCloseTo(p[0],8);
 const map={geo:grid,w:256,h:256};
 expect(worldFile(map).split("\n").slice(0,4)).toEqual(["1","0","0","-1"]);
 expect(Number(worldFile(map).split("\n")[4])).toBeCloseTo(x-127.5,7);
 const fc=designFeatures({rows:[{id:"row",points:[[128,128],[130,128]]}]},map,true);
 expect(fc.features[0].geometry.coordinates[0][1]).toBeCloseTo(p[1],7);
 expect(()=>siteGrid(0,0,100)).toThrow();
});
test.each([0.5,1,2])("contours interpolate a synthetic east-facing slope at %s metres",interval=>{
 const n=24,values=Float32Array.from({length:n*n},(_,i)=>n-i%n),t=deriveTerrain(values,n,2,interval);
 expect(t.lines.length).toBeGreaterThan(0);expect(t.flow.length).toBeGreaterThan(0);
 for(const [z,a,b] of t.lines){expect(z%interval).toBe(0);expect(a[0]).toBeCloseTo((n-z+.5)*2);expect(a[0]).toBeCloseTo(b[0]);}
 expect(t.shade[3]).toBeGreaterThan(0);
});
