import { Link } from "react-router-dom";

const frameworks = [
  ["Permaculture · element analysis", "Choose one element: a vegetable bed, an orchard tree or a pond. What does it need? What does it provide? Who tends it? Which neighbour can use its outputs, and where could the two conflict?", "field", "Record the relationships in a field note"],
  ["Regenerative design · observe and adapt", "Choose a small trial. Record soil cover, water availability and the time you can give it. Return after rain and in the dry season before expanding.", "foundations", "Review soil, access and resources"],
  ["Water retention · follow the overflow", "Trace where water enters, pools and leaves. Check the downstream receiving route and who uses it before considering infiltration. Pond banks, liners and outlets need site-specific review.", "water", "Open Water Journey"],
  ["Agroforestry · plan succession", "Choose a crop tree, support vegetation and a ground cover. Check future light, animal protection, harvest access and who will prune or mow each layer.", "syntropic-designer", "Explore a planting row"],
];

export function FrameworkGuide({ projectId }) {
  return <section className="parchment-card rounded-2xl p-5 mt-6">
    <h2 className="serif text-2xl">Choose a design framework</h2>
    {frameworks.map(([name, prompt, route, action]) => <details key={route} className="mt-2">
      <summary className="cursor-pointer py-3 font-medium">{name}</summary>
      <p className="text-sm">{prompt}</p>
      <Link className="inline-flex items-center min-h-[44px] underline" to={`/project/${projectId}/${route}`}>{action} →</Link>
    </details>)}
  </section>;
}
