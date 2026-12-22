import React, { useState } from 'react';
import { Sparkles, Plus, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { AiClientError, generateExecutionPlan, type HealthStatus } from '../../lib/aiClient';
import { uid } from '../../lib/crypto';
import type { ProjectItem, ProjectTask, WorkspaceState } from '../../types/humanity';

interface ExecutionModuleProps {
  state: WorkspaceState;
  health: HealthStatus | null;
  onUpdateState: (updater: (prev: WorkspaceState) => WorkspaceState) => void;
}

export const ExecutionModule: React.FC<ExecutionModuleProps> = ({
  state,
  health,
  onUpdateState,
}) => {
  const [selectedId, setSelectedId] = useState(state.projects[0]?.id || '');
  const [showNew, setShowNew] = useState(state.projects.length === 0);
  const [newTitle, setNewTitle] = useState('');
  const [newGoal, setNewGoal] = useState('');
  const [timeline, setTimeline] = useState('4 weeks');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDep, setTaskDep] = useState('');
  const [taskBlocker, setTaskBlocker] = useState('');
  const [weeklyNote, setWeeklyNote] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [firstActionBanner, setFirstActionBanner] = useState('');

  const activeProject = state.projects.find((p) => p.id === selectedId) || state.projects[0] || null;

  function createProject(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || !newGoal.trim()) return;
    const proj: ProjectItem = {
      id: uid('proj'),
      title: newTitle.trim(),
      goal: newGoal.trim(),
      status: 'Planning',
      visibility: state.profile.preferences.defaultIdeaVisibility,
      teamMembers: [state.profile.name],
      milestones: [],
      tasks: [],
      weeklyNotes: [],
      createdAt: new Date().toISOString(),
    };
    onUpdateState((prev) => ({
      ...prev,
      projects: [proj, ...prev.projects],
    }));
    setSelectedId(proj.id);
    setNewTitle('');
    setNewGoal('');
    setShowNew(false);
  }

  async function handleGenerateAiPlan(proj: ProjectItem) {
    setAiError('');
    setFirstActionBanner('');
    setAiLoading(true);
    try {
      const res = await generateExecutionPlan({
        projectTitle: proj.title,
        goal: proj.goal,
        skills: state.profile.skills.join(', ') || 'Beginner / learning',
        timeline,
      });

      const generatedTasks: ProjectTask[] = (res.plan.tasks || []).map((t) => ({
        id: uid('task'),
        title: t.title,
        priority: t.priority === 'High' || t.priority === 'Low' ? t.priority : 'Medium',
        status: 'todo',
        estimatedHours: Number(t.estimatedHours) || 2,
        dependency: t.dependency || 'None',
        blockerRisk: t.blockerRisk || 'Verify assumptions early',
        dueDate: new Date(Date.now() + Math.max(1, Number(t.dueOffsetDays) || 7) * 86_400_000)
          .toISOString()
          .slice(0, 10),
      }));

      const generatedMilestones = (res.plan.milestones || []).map((m) => ({
        id: uid('ms'),
        title: m.title,
        targetWindow: m.targetWindow,
        deliverable: m.deliverable,
        completed: false,
      }));

      onUpdateState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === proj.id
            ? {
                ...p,
                status: 'Active',
                milestones: [...p.milestones, ...generatedMilestones],
                tasks: [...p.tasks, ...generatedTasks],
              }
            : p
        ),
      }));
      if (res.plan.firstAction48h) {
        setFirstActionBanner(res.plan.firstAction48h);
      }
    } catch (err) {
      setAiError(err instanceof AiClientError ? err.message : 'Unable to generate execution plan.');
    } finally {
      setAiLoading(false);
    }
  }

  function updateTaskStatus(projectId: string, taskId: string, status: ProjectTask['status']) {
    onUpdateState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              tasks: p.tasks.map((t) =>
                t.id === taskId
                  ? {
                      ...t,
                      status,
                      completedAt: status === 'done' ? new Date().toISOString() : undefined,
                    }
                  : t
              ),
            }
          : p
      ),
    }));
  }

  function addManualTask(e: React.FormEvent) {
    e.preventDefault();
    if (!activeProject || !taskTitle.trim()) return;
    const task: ProjectTask = {
      id: uid('task'),
      title: taskTitle.trim(),
      priority: 'Medium',
      status: 'todo',
      estimatedHours: 2,
      dependency: taskDep.trim() || 'None',
      blockerRisk: taskBlocker.trim() || 'None noted',
      dueDate: new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10),
    };
    onUpdateState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === activeProject.id ? { ...p, tasks: [task, ...p.tasks] } : p
      ),
    }));
    setTaskTitle('');
    setTaskDep('');
    setTaskBlocker('');
  }

  function addWeeklyReport(e: React.FormEvent) {
    e.preventDefault();
    if (!activeProject || !weeklyNote.trim()) return;
    onUpdateState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === activeProject.id
          ? {
              ...p,
              weeklyNotes: [
                {
                  id: uid('wn'),
                  weekOf: new Date().toISOString().slice(0, 10),
                  summary: weeklyNote.trim(),
                },
                ...p.weeklyNotes,
              ],
            }
          : p
      ),
    }));
    setWeeklyNote('');
  }

  function toggleMilestone(projectId: string, msId: string) {
    onUpdateState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              milestones: p.milestones.map((m) => (m.id === msId ? { ...m, completed: !m.completed } : m)),
            }
          : p
      ),
    }));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs text-slate-500">
            Tasks, Dependencies & Weekly Reports · {health?.ai.configured ? 'Live Gemini planner enabled' : 'AI key needed for auto-planning'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] mt-1">
            Execution Engine
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
            Replace vague ambition with realistic next actions, explicit dependencies, blocker tracking, and completion logs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNew((s) => !s)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B1220] hover:bg-[#131E35] text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{showNew ? 'Close Form' : 'New Project'}</span>
        </button>
      </div>

      {showNew && (
        <form onSubmit={createProject} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0B1220]">Create Project Workspace</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Project title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Campus Surplus Food Pilot"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Target timeline</label>
              <input
                type="text"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Concrete outcome goal</label>
            <textarea
              required
              rows={2}
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value)}
              placeholder="State the measurable outcome you want to reach."
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-lg"
          >
            Create Project
          </button>
        </form>
      )}

      {aiError && (
        <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 text-sm text-amber-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{aiError}</span>
        </div>
      )}

      {firstActionBanner && (
        <div className="p-4 rounded-xl border border-teal-200 bg-teal-50 text-sm text-teal-900">
          <strong>First 48-hour action:</strong> {firstActionBanner}
        </div>
      )}

      {state.projects.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
          No projects yet. Create a project above to organize milestones and tasks.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-2.5">
            {state.projects.map((p) => {
              const done = p.tasks.filter((t) => t.status === 'done').length;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors ${
                    activeProject?.id === p.id
                      ? 'bg-white border-[#2563EB]'
                      : 'bg-white/70 border-slate-200 hover:bg-white'
                  }`}
                >
                  <div className="text-xs text-slate-500">{p.status} · {done}/{p.tasks.length} tasks done</div>
                  <div className="text-sm font-bold text-[#0B1220] mt-1">{p.title}</div>
                  <div className="text-xs text-slate-500 mt-1 line-clamp-2">{p.goal}</div>
                </button>
              );
            })}
          </div>

          {activeProject && (
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
                  <div className="max-w-xl">
                    <p className="text-xs text-slate-500">
                      Team: {activeProject.teamMembers.join(', ')} · Visibility: {activeProject.visibility}
                    </p>
                    <h2 className="text-xl font-bold text-[#0B1220] mt-1">{activeProject.title}</h2>
                    <p className="text-sm text-slate-600 mt-1.5">{activeProject.goal}</p>
                  </div>
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={() => handleGenerateAiPlan(activeProject)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{aiLoading ? 'Generating...' : 'Generate AI Task Plan'}</span>
                  </button>
                </div>

                {/* Milestones */}
                {activeProject.milestones.length > 0 && (
                  <div className="py-5 border-b border-slate-100">
                    <h3 className="text-sm font-bold text-[#0B1220] mb-3">Milestones</h3>
                    <div className="space-y-2.5">
                      {activeProject.milestones.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => toggleMilestone(activeProject.id, m.id)}
                          className="w-full text-left flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 hover:bg-slate-50"
                        >
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              m.completed ? 'text-[#0D9488]' : 'text-slate-300'
                            }`}
                          />
                          <div className="flex-1">
                            <div className={`text-sm font-semibold ${m.completed ? 'line-through text-slate-400' : 'text-[#0B1220]'}`}>
                              {m.title}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {m.targetWindow} · Deliverable: {m.deliverable}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Add Manual Task */}
                <form onSubmit={addManualTask} className="py-5 border-b border-slate-100 grid grid-cols-1 md:grid-cols-4 gap-2.5">
                  <input
                    type="text"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="Add executable task..."
                    className="md:col-span-2 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={taskDep}
                    onChange={(e) => setTaskDep(e.target.value)}
                    placeholder="Dependency (optional)"
                    className="px-3 py-2 text-xs border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#0B1220] text-white text-xs font-semibold rounded-lg"
                  >
                    Add Task
                  </button>
                </form>

                {/* Task Table */}
                <div className="pt-5">
                  <h3 className="text-sm font-bold text-[#0B1220] mb-3">
                    Tasks & Blockers ({activeProject.tasks.length})
                  </h3>
                  {activeProject.tasks.length === 0 ? (
                    <p className="text-sm text-slate-500">Add a task above or generate a realistic plan with Gemini AI.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {activeProject.tasks.map((t) => (
                        <div key={t.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className={`text-sm font-medium ${t.status === 'done' ? 'line-through text-slate-400' : 'text-[#0B1220]'}`}>
                              {t.title}
                            </div>
                            <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2">
                              <span>{t.priority} priority</span>
                              <span>·</span>
                              <span className="font-mono tabular-nums">{t.estimatedHours}h</span>
                              <span>·</span>
                              <span className="font-mono">Due {t.dueDate}</span>
                              {t.dependency !== 'None' && (
                                <>
                                  <span>·</span>
                                  <span>Depends on: {t.dependency}</span>
                                </>
                              )}
                            </div>
                            {t.blockerRisk && t.blockerRisk !== 'None noted' && (
                              <div className="text-xs text-amber-800">
                                Blocker note: {t.blockerRisk}
                              </div>
                            )}
                          </div>
                          <select
                            value={t.status}
                            onChange={(e) =>
                              updateTaskStatus(activeProject.id, t.id, e.target.value as ProjectTask['status'])
                            }
                            aria-label={`Status for ${t.title}`}
                            className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white text-slate-800 shrink-0"
                          >
                            <option value="todo">To do</option>
                            <option value="in_progress">In progress</option>
                            <option value="blocked">Blocked</option>
                            <option value="done">Completed</option>
                          </select>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Weekly Reports */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-4 h-4 text-slate-600" />
                  <h3 className="text-sm font-bold text-[#0B1220]">Weekly Progress Reports</h3>
                </div>
                <form onSubmit={addWeeklyReport} className="flex gap-2.5 mb-4">
                  <input
                    type="text"
                    value={weeklyNote}
                    onChange={(e) => setWeeklyNote(e.target.value)}
                    placeholder="What shipped, what blocked you, and what changes next week?"
                    className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#0B1220] text-white text-xs font-semibold rounded-lg whitespace-nowrap"
                  >
                    Save Report
                  </button>
                </form>
                <div className="divide-y divide-slate-100">
                  {activeProject.weeklyNotes.map((wn) => (
                    <div key={wn.id} className="py-2.5 text-xs flex items-start justify-between gap-4">
                      <span className="text-slate-700">{wn.summary}</span>
                      <span className="font-mono text-slate-400 shrink-0">Week of {wn.weekOf}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
