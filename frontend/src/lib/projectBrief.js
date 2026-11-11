import { PLANT_MAP } from '@/data/plants';
import { makeItRealDeck } from '@/data/quickStart';
import { collectUnknowns } from '@/rules/engine';

// Only include project data already saved; never turn a task into a measurement.
export function projectBrief(project) {
  const s = project?.state || {}, intake = s.intake || {}, loc = intake.locate || {};
  const lines = [`Project: ${project?.name || 'Untitled'}`, `Goal: ${intake.goals?.three_years || intake.welcome?.goal || 'Unknown'}`];
  const area = loc.area_m2 ? `${loc.area_m2} m²` : loc.area_ha ? `${loc.area_ha} ha` : 'Unknown';
  lines.push(`Region: ${loc.region || 'Unknown'}`, `Area: ${area} (${loc.area_source || 'provenance unknown'})`);
  if (s.templateOrigin?.reviewRequired) lines.push(`Assumptions: copied from ${s.templateOrigin.name}; site details and dimensions require review.`);
  if (s.visualPlan?.activeScenario) lines.push(`Selected scenario: ${s.visualPlan.activeScenario}`);
  lines.push('Design elements (status and measurements require review):');
  const features = (s.canvas?.features || []).filter(f => !['ridge','valley'].includes(f.type));
  if (!features.length) lines.push('- None recorded');
  features.forEach(f => { const p = PLANT_MAP[f.plantId]; lines.push(`- ${f.label || p?.common || f.type}${p?.latin ? ` (${p.latin})` : ''}${f.type === 'waterConcept' ? ' — concept; qualified review needed' : ''}`); });
  const visual = s.visualPlan || {};
  if (visual.activeScenario || visual.elements?.length || visual.strokes?.length) {
    lines.push('Current visual plan (separate from the canvas):');
    (visual.elements || []).forEach(e => lines.push(`- ${e.label || e.type || 'Unlabelled element'}`));
    if (visual.strokes?.length) lines.push(`- ${visual.strokes.length} drawn line(s); dimensions not established by this brief.`);
    if (!visual.elements?.length && !visual.strokes?.length) lines.push('- No visual elements recorded.');
  }
  lines.push('Suggested next actions:');
  makeItRealDeck(s).flatMap(x => x.cards).slice(0, 5).forEach(c => lines.push(`- ${c.action}${c.blocked ? ` (blocked: ${c.blockReason})` : ''}`));
  const unknowns = collectUnknowns(intake);
  lines.push('Unknowns and review:');
  if (unknowns.length) unknowns.forEach(u => lines.push(`- ${u.section}: ${u.item}`));
  else lines.push('- Site conditions still require verification.');
  lines.push('Water and earthworks require appropriate professional review. Task completion does not establish a measurement.');
  return lines.join('\n');
}
