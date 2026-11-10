import { saveVisualScenario } from './visualScenarioSave';
test('saving an active scenario updates only that snapshot and preserves calibration', () => {
 const previous={activeScenario:'A',scaleCalibration:{knownMeters:5},scenarios:{A:{name:'A',strokes:[]},B:{name:'B',elements:[{id:'other'}]}}};
 const drawing={strokes:[{id:'edit',points:[[1,2],[3,4]]}],elements:[],concepts:[],underlay:null};
 const result=saveVisualScenario(previous,drawing,'now');
 expect(result.scenarios.A.strokes).toEqual(drawing.strokes);
 expect(result.scenarios.B).toEqual(previous.scenarios.B);
 expect(result.scaleCalibration).toEqual({knownMeters:5});
 expect(previous.scenarios.A.strokes).toEqual([]);
 drawing.strokes[0].id='later'; expect(result.scenarios.A.strokes[0].id).toBe('edit');
});
test('older projects without scenarios retain their fields', () => {
 expect(saveVisualScenario({scaleCalibration:{knownMeters:3}},{strokes:[]},'now').scaleCalibration.knownMeters).toBe(3);
});
