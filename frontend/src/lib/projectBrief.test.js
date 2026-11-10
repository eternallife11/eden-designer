import { projectBrief } from './projectBrief';
test('reports unknowns and template assumptions without inventing a measured area', () => {
 const text = projectBrief({ name:'Garden', state:{ templateOrigin:{name:'Demo', reviewRequired:true}, canvas:{features:[{type:'plant',plantId:'p02',label:'Fig'}]} } });
 expect(text).toContain('Area: Unknown (provenance unknown)');
 expect(text).toContain('Ficus carica');
 expect(text).toContain('site details and dimensions require review');
 expect(text).not.toContain('undefined');
});
test('brief includes the current visual plan without leaking other scenarios', () => {
 const text = projectBrief({name:'Land',state:{visualPlan:{activeScenario:'A',elements:[{label:'Current fig'}],strokes:[{id:'line'}],scenarios:{A:{elements:[{label:'Current fig'}]},B:{elements:[{label:'Other scenario secret'}]}}}}});
 expect(text).toContain('Selected scenario: A');
 expect(text).toContain('Current fig');
 expect(text).toContain('1 drawn line(s)');
 expect(text).not.toContain('Other scenario secret');
});
