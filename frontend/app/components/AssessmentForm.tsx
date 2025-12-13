// frontend/app/components/AssessmentForm.tsx
"use client"

import React, { useEffect, useState } from "react";
import axios from "axios";

type InputType = "buttons" | "sliders" | "radio";

const SKILLS = [
  "ability",
  "attitude",
  "agility",
  "endurance",
  "winning_ball_back",
  "strength",
  "ball_control",
  "moving_ball",
  "spatial_awareness",
  "tactical_knowledge",
  "decision_making",
];

type Props = {
  playerId: number;
  inputType?: InputType; // overrides global config for this form
  initialValues?: Partial<Record<string, number>>;
  onSaved?: (resp?: any) => void;
  className?: string;
};

export default function AssessmentForm({
  playerId,
  inputType = "buttons",
  initialValues = {},
  onSaved,
  className = "",
}: Props) {
  const [values, setValues] = useState<Record<string, number>>(() => {
    const base: Record<string, number> = {};
    SKILLS.forEach((s) => {
      base[s] = initialValues[s] ?? 3;
    });
    return base;
  });
  const [comments, setComments] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [globalInputType, setGlobalInputType] = useState<InputType | null>(null);

  useEffect(() => {
    // fetch global config to respect admin-managed input type if available
    const token = localStorage.getItem("token");
    if (!token) return;
    axios
      .get("/api/admin/config", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => {
        const cfg = r.data || {};
        if (cfg.assessment_input_type && ["buttons", "sliders", "radio"].includes(cfg.assessment_input_type)) {
          setGlobalInputType(cfg.assessment_input_type as InputType);
        }
      })
      .catch(() => {
        // ignore errors; use local prop
      });
  }, []);

  const effectiveInputType: InputType = (globalInputType ?? inputType) as InputType;

  const setSkill = (skill: string, v: number) => {
    setValues((prev) => ({ ...prev, [skill]: v }));
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const payload: any = {
        player_id: playerId,
        comments,
      };
      SKILLS.forEach((s) => {
        payload[s] = Number(values[s] ?? 3);
      });
      const res = await axios.post("/api/assessments", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSaving(false);
      if (onSaved) onSaved(res.data);
      else {
        // default feedback
        alert("Assessment saved");
      }
    } catch (err: any) {
      setSaving(false);
      setError(err?.response?.data?.detail || "Failed to save assessment");
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`w-full max-w-2xl mx-auto ${className}`}>
      <div className="bg-white rounded-lg shadow p-4">
        <h3 className="text-lg font-semibold mb-3">New Assessment</h3>

        {error && <div className="mb-3 text-sm text-red-600">{error}</div>}

        <div className="space-y-4">
          {SKILLS.map((skill) => {
            const label = skill.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
            const current = values[skill] ?? 3;

            return (
              <div key={skill} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <label className="w-full sm:w-1/3 text-sm font-medium text-gray-700">{label}</label>

                <div className="w-full sm:w-2/3">
                  {effectiveInputType === "buttons" && (
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setSkill(skill, v)}
                          aria-pressed={current === v}
                          className={`w-12 h-12 rounded-lg flex items-center justify-center text-sm font-medium focus:outline-none focus:ring-2 ${
                            current === v ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  )}

                  {effectiveInputType === "sliders" && (
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={1}
                        max={5}
                        value={current}
                        onChange={(e) => setSkill(skill, Number(e.target.value))}
                        className="w-full"
                        aria-label={`${label} slider`}
                      />
                      <div className="w-10 text-center text-sm font-medium">{current}</div>
                    </div>
                  )}

                  {effectiveInputType === "radio" && (
                    <div className="flex gap-3">
                      {[1, 2, 3, 4, 5].map((v) => (
                        <label key={v} className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name={skill}
                            value={v}
                            checked={current === v}
                            onChange={() => setSkill(skill, v)}
                            className="w-4 h-4"
                          />
                          <span className="text-sm">{v}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Comments</label>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows={4}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Optional notes about the assessment (strengths, areas to work on)"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className={`flex-1 py-3 rounded-lg text-white text-sm font-medium ${
                saving ? "bg-gray-400" : "bg-green-600 hover:bg-green-700"
              }`}
            >
              {saving ? "Saving…" : "Save Assessment"}
            </button>

            <button
              type="button"
              onClick={() => {
                // reset to defaults
                const reset: Record<string, number> = {};
                SKILLS.forEach((s) => (reset[s] = initialValues[s] ?? 3));
                setValues(reset);
                setComments("");
                setError(null);
              }}
              className="py-3 px-4 rounded-lg bg-gray-100 text-gray-800 text-sm font-medium"
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}