import { LocalText } from "@/i18n/LocalText";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { EdenMentor } from "@/components/EdenMentor";
import { getProject, cacheProject, readCache } from "@/lib/api";
import { toast } from "sonner";

export default function MentorPage(){
  const {id}=useParams(); const [project,setProject]=useState(null);
  useEffect(()=>{(async()=>{try{const p=await getProject(id);setProject(p);cacheProject(p);}catch{const c=readCache(id);if(c)setProject(c);else toast.error("Could not load project");}})();},[id]);
  if(!project)return <div className="min-h-screen"><Nav/><div className="p-6 text-sm"><LocalText id="ui.33ce417454bf"/></div></div>;
  return <div className="min-h-screen botanical-page-wash"><Nav project={project}/><main className="max-w-4xl mx-auto px-4 sm:px-5 py-8">
    <section className="max-w-3xl"><span className="chip"><LocalText id="ui.eff16f5f1d7c"/></span><h1 className="serif text-4xl sm:text-5xl text-[color:var(--forest-dark)] mt-2"><LocalText id="ui.b46d63cd39a0"/></h1><p className="mt-3 text-[color:var(--ink-soft)]"><LocalText id="ui.f7f181aef9c5"/></p></section>
    <div className="mt-7"><EdenMentor projectId={id} page="mentor-page"/></div>
    <section className="mt-6 parchment-card rounded-2xl p-4 flex flex-wrap gap-3 items-center justify-between"><div><div className="serif text-xl text-[color:var(--forest-dark)]"><LocalText id="ui.d4731fb34dbf"/></div><p className="text-xs text-[color:var(--ink-soft)] mt-1"><LocalText id="ui.0015e42d8e85"/></p></div><div className="flex gap-2"><Link to={`/project/${id}/visual-plan`} className="eden-btn-primary rounded-full px-4 py-2 text-sm"><LocalText id="ui.ee450fe8593d"/></Link><Link to={`/project/${id}/workspace`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm"><LocalText id="ui.5d90d4fd3491"/></Link></div></section>
  </main></div>;
}
