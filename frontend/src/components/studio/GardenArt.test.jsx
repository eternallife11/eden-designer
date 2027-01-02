import { perimeterOf } from "@/design/access";
import { areaOf, newElement, bboxOf } from "@/design/elements";
import { measuredLines, duplicateLine } from "./MeasuredRows";
import { zoneGuideContent } from "@/design/zoneGuide";

test("five measured eastbound rows at centre spacing",()=>{
 const rows=measuredLines({x:10,y:6,length:40,count:5,spacing:12,bearing:90});
 expect(rows).toHaveLength(5);
 expect(rows[4][0][0]).toBeCloseTo(10); expect(rows[4][0][1]).toBeCloseTo(54);
 expect(rows[4][1][0]).toBeCloseTo(50);
 expect(rows[4][1][1]).toBeCloseTo(54);
 expect(duplicateLine([[10,6],[50,6]],12)).toEqual([[10,18],[50,18]]);
 expect(duplicateLine([[0,0],[0,0]],12)).toEqual([]);
});
test.each(["mandala","herb_spiral","keyhole","potager","greenhouse","raised_mandala","raised_triangle","raised_rectangle","raised_bed"])("%s keeps dimensions and editable guide",type=>{
 const el=newElement(type,[30,30]);
 const box=bboxOf(el);
 expect(box.x+box.w/2).toBe(30);
 expect(box.y+box.h/2).toBe(30);
 const resized=el.r?{...el,r:el.r*2}:{...el,w:el.w*2,h:el.h*2};
 expect(areaOf(resized)).toBeCloseTo(4*areaOf(el));
 for(const lang of ["en","pt-PT","pt-BR"]){
  expect(zoneGuideContent(el,lang).fields).toHaveLength(5);
  expect(zoneGuideContent({...el,guide:{steps:"mark"}},lang).fields[2]).toBe("mark");
 }
});
test("triangular footprint and fence use the base and two sloping sides",()=>{
 const triangle={...newElement("raised_triangle",[0,0]),w:6,h:4,rotation:60};
 expect(areaOf(triangle)).toBe(12);
 expect(perimeterOf(triangle)).toBe(16);
});
