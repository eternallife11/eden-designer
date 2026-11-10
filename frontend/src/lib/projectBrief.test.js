import { projectBrief } from './projectBrief';
test('reports unknowns and template assumptions without inventing a measured area', () => {
 const text = projectBrief({ name:'Garden', state:{ templateOrigin:{name:'Demo', reviewRequired:true}, canvas:{features:[{type:'plant',plantId:'p02',label:'Fig'}]} } });
 expect(text).toContain('Area: Unknown (provenance unknown)');
 expect(text).toContain('Ficus carica');
 expect(text).toContain('site details and dimensions require review');
 expect(text).not.toContain('undefined');
});
