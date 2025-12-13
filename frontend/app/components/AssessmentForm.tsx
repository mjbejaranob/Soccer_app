"use client"
import React, { useState } from "react";
import axios from "axios";

const SKILLS = [
  "ability","attitude","agility","endurance","winning_ball_back","strength",
  "ball_control","moving_ball","spatial_awareness","tactical_knowledge","decision_making"
];

export default function AssessmentForm({ playerId, inputType = "buttons" }: { playerId: number, inputType?: string }) {
  const [values, setValues] = useState<Record<string,number>>({});
  const [comments, setComments] = useState("");

  const setVal = (k:string, v:number) => setValues(prev=>({...prev, [k]: v}));

  const submit = async (e:any) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    const payload: any = { player_id: playerId, comments };
    SKILLS.forEach(s => payload[s] = values[s] || 3);
    await axios.post("/api/assessments", payload, { headers: { Authorization: `Bearer ${token}` }});
    alert("Saved");
  };

  return (
    <form onSubmit={submit} className="p-4">
      {SKILLS.map(skill => (
        <div key={skill} className="mb-4">
          <label className="block font-medium">{skill.replace(/_/g," ")}</label>
          <div className="mt-2">
            {inputType === "buttons" && (
              <div className="flex gap-2">
                {[1,2,3,4,5].map(v => (
                  <button key={v} type="button" onClick={()=>setVal(skill,v)} className={`w-12 h-12 rounded ${values[skill]===v ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>{v}</button>
                ))}
              </div>
            )}
            {inputType === "sliders" && (
              <input type="range" min="1" max="5" defaultValue={3} onChange={(e)=>setVal(skill,parseInt(e.target.value))} />
            )}
            {inputType === "radio" && (
              <div className="flex gap-2">
                {[1,2,3,4,5].map(v => (
                  <label key={v} className="inline-flex items-center gap-2">
                    <input type="radio" name={skill} value={v} onChange={()=>setVal(skill,v)} />
                    <span>{v}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
      <div className="mb-4">
        <label className="block">Comments</label>
        <textarea value={comments} onChange={e=>setComments(e.target.value)} className="w-full p-2 border rounded" />
      </div>
      <button className="w-full py-3 bg-green-600 text-white rounded">Save Assessment</button>
    </form>
  );
}