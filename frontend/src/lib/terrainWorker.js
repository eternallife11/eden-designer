/* eslint-env worker */
import {deriveTerrain} from "./terrainGrid";
self.onmessage=({data:{v,n,step,interval}})=>{
 try{self.postMessage({...deriveTerrain(v,n,step,interval),n,step});}
 catch(e){self.postMessage({error:e.message});}
};
