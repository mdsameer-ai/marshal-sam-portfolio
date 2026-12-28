import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type {
  JourneyMilestone,
  LearningLogEntry,
  SkillCategory,
  SkillItem,
  SkillStage,
} from '../../types/portfolio';
import { createSafeId, sanitizeText } from '../../utils/security';
import {
  adminInputClass,
  adminLabelClass,
  adminSelectClass,
} from './adminStyles';

interface SkillsLogTabProps {
  skills: SkillItem[];
  learningLog: LearningLogEntry[];
  milestones: JourneyMilestone[];
  onChangeSkills: (next: SkillItem[]) => void;
  onChangeLog: (next: LearningLogEntry[]) => void;
  onChangeMilestones: (next: JourneyMilestone[]) => void;
  onNotify: (msg: string, tone?: 'ok' | 'err') => void;
}

const SKILL_CATEGORIES: SkillCategory[] = ['Languages', 'AI & Data', 'Core CS & Tools'];
const SKILL_STAGES: SkillStage[] = [
  'Practicing Daily',
  'Foundations',
  'Exploring',
  'Proficient',
];
const MILESTONE_TYPES: JourneyMilestone['type'][] = [
  'Education',
  'Certification',
  'Hackathon',
  'Internship',
  'Milestone',
];

export function SkillsLogTab({
  skills,
  learningLog,
  milestones,
  onChangeSkills,
  onChangeLog,
  onChangeMilestones,
  onNotify,
}: SkillsLogTabProps) {
  const [skillName, setSkillName] = useState('');
  const [skillCat, setSkillCat] = useState<SkillCategory>('AI & Data');
  const [skillStage, setSkillStage] = useState<SkillStage>('Exploring');
  const [skillNote, setSkillNote] = useState('');

  const [logDate, setLogDate] = useState('');
  const [logTitle, setLogTitle] = useState('');
  const [logTag, setLogTag] = useState('');
  const [logDetails, setLogDetails] = useState('');

  const [milePeriod, setMilePeriod] = useState('');
  const [mileType, setMileType] = useState<JourneyMilestone['type']>('Certification');
  const [mileTitle, setMileTitle] = useState('');
  const [mileOrg, setMileOrg] = useState('');
  const [mileDesc, setMileDesc] = useState('');

  const addSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const name = sanitizeText(skillName, 60);
    if (!name) {
      onNotify('Skill name is required.', 'err');
      return;
    }
    onChangeSkills([
      ...skills,
      {
        id: createSafeId('skill'),
        name,
        category: skillCat,
        stage: skillStage,
        note: sanitizeText(skillNote, 140) || undefined,
      },
    ]);
    setSkillName('');
    setSkillNote('');
    onNotify(`Added skill "${name}".`);
  };

  const addLog = (e: React.FormEvent) => {
    e.preventDefault();
    const title = sanitizeText(logTitle, 120);
    if (!title) {
      onNotify('Log entry title is required.', 'err');
      return;
    }
    onChangeLog([
      {
        id: createSafeId('log'),
        dateLabel: sanitizeText(logDate, 32) || 'Dec 2026',
        title,
        tag: sanitizeText(logTag, 28) || undefined,
        details: sanitizeText(logDetails, 600, true),
      },
      ...learningLog,
    ]);
    setLogDate('');
    setLogTitle('');
    setLogTag('');
    setLogDetails('');
    onNotify('Added Learning Log entry.');
  };

  const addMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    const title = sanitizeText(mileTitle, 120);
    if (!title) {
      onNotify('Milestone title is required.', 'err');
      return;
    }
    onChangeMilestones([
      {
        id: createSafeId('mile'),
        period: sanitizeText(milePeriod, 40) || '2027',
        type: mileType,
        title,
        organization: sanitizeText(mileOrg, 140),
        description: sanitizeText(mileDesc, 600, true),
      },
      ...milestones,
    ]);
    setMilePeriod('');
    setMileTitle('');
    setMileOrg('');
    setMileDesc('');
    onNotify(`Added milestone "${title}".`);
  };

  return (
    <div className="space-y-8">
      {/* Skills */}
      <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
        <h3 className="mb-4 font-display text-base font-semibold text-[#F8FAFC]">
          Skills &amp; Learning Stages
        </h3>
        <form onSubmit={addSkill} className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <input
            className={`${adminInputClass} sm:col-span-3`}
            placeholder="Skill (e.g., PyTorch)"
            value={skillName}
            onChange={(e) => setSkillName(e.target.value)}
            maxLength={60}
          />
          <select
            className={`${adminSelectClass} sm:col-span-3`}
            value={skillCat}
            onChange={(e) => setSkillCat(e.target.value as SkillCategory)}
          >
            {SKILL_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            className={`${adminSelectClass} sm:col-span-3`}
            value={skillStage}
            onChange={(e) => setSkillStage(e.target.value as SkillStage)}
          >
            {SKILL_STAGES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="gold-btn inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold sm:col-span-3"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Skill</span>
          </button>
          <input
            className={`${adminInputClass} sm:col-span-12`}
            placeholder="Optional short note (e.g., Tensors, autograd & starter models)"
            value={skillNote}
            onChange={(e) => setSkillNote(e.target.value)}
            maxLength={140}
          />
        </form>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {skills.map((skill) => (
            <div
              key={skill.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[#F8FAFC]">
                  {skill.name}
                </p>
                <p className="font-mono text-[10px] text-[#94A3B8]">
                  {skill.category}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <select
                  aria-label={`Stage for ${skill.name}`}
                  className="rounded-lg border border-white/12 bg-[#0B101D] px-2 py-1 font-mono text-[10px] text-[#F1D57A] focus:border-[#D4AF37]/50 focus:outline-none"
                  value={skill.stage}
                  onChange={(e) => {
                    const nextStage = e.target.value as SkillStage;
                    onChangeSkills(
                      skills.map((item) =>
                        item.id === skill.id ? { ...item, stage: nextStage } : item,
                      ),
                    );
                    onNotify(`Updated ${skill.name} to "${nextStage}".`);
                  }}
                >
                  {SKILL_STAGES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    onChangeSkills(skills.filter((item) => item.id !== skill.id));
                    onNotify(`Deleted skill "${skill.name}".`);
                  }}
                  aria-label={`Delete ${skill.name}`}
                  className="rounded-lg border border-white/10 p-1.5 text-[#94A3B8] hover:border-rose-400/45 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Learning Log & Milestones */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
          <h3 className="mb-4 font-display text-base font-semibold text-[#F8FAFC]">
            Learning Log Entries
          </h3>
          <form onSubmit={addLog} className="mb-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={adminLabelClass} htmlFor="admin-log-date">
                  Date Label
                </label>
                <input
                  id="admin-log-date"
                  className={adminInputClass}
                  placeholder="Jan 2027"
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                />
              </div>
              <div>
                <label className={adminLabelClass} htmlFor="admin-log-tag">
                  Tag
                </label>
                <input
                  id="admin-log-tag"
                  className={adminInputClass}
                  placeholder="DSA / Kaggle"
                  value={logTag}
                  onChange={(e) => setLogTag(e.target.value)}
                />
              </div>
            </div>
            <input
              className={adminInputClass}
              placeholder="Headline update"
              value={logTitle}
              onChange={(e) => setLogTitle(e.target.value)}
            />
            <textarea
              className={`${adminInputClass} min-h-[68px] resize-y`}
              placeholder="What you learned or shipped..."
              value={logDetails}
              onChange={(e) => setLogDetails(e.target.value)}
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#38BDF8]/40 bg-[#38BDF8]/12 px-4 py-2 text-xs font-semibold text-[#7DD3FC] hover:border-[#38BDF8]/70"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Log Entry</span>
            </button>
          </form>

          <div className="space-y-2.5">
            {learningLog.map((entry) => (
              <div
                key={entry.id}
                className="flex items-start justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"
              >
                <div className="min-w-0">
                  <p className="font-mono text-[10px] text-[#38BDF8]">
                    {entry.dateLabel}
                  </p>
                  <p className="text-sm font-medium text-[#F8FAFC]">{entry.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onChangeLog(learningLog.filter((item) => item.id !== entry.id));
                    onNotify('Deleted log entry.');
                  }}
                  aria-label={`Delete log ${entry.title}`}
                  className="rounded-lg border border-white/10 p-1.5 text-[#94A3B8] hover:border-rose-400/45 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
          <h3 className="mb-4 font-display text-base font-semibold text-[#F8FAFC]">
            Journey Milestones
          </h3>
          <form onSubmit={addMilestone} className="mb-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={adminLabelClass} htmlFor="admin-mile-period">
                  Period
                </label>
                <input
                  id="admin-mile-period"
                  className={adminInputClass}
                  placeholder="Summer 2027"
                  value={milePeriod}
                  onChange={(e) => setMilePeriod(e.target.value)}
                />
              </div>
              <div>
                <label className={adminLabelClass} htmlFor="admin-mile-type">
                  Type
                </label>
                <select
                  id="admin-mile-type"
                  className={adminSelectClass}
                  value={mileType}
                  onChange={(e) =>
                    setMileType(e.target.value as JourneyMilestone['type'])
                  }
                >
                  {MILESTONE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <input
              className={adminInputClass}
              placeholder="Milestone title"
              value={mileTitle}
              onChange={(e) => setMileTitle(e.target.value)}
            />
            <input
              className={adminInputClass}
              placeholder="Organization / Institution"
              value={mileOrg}
              onChange={(e) => setMileOrg(e.target.value)}
            />
            <textarea
              className={`${adminInputClass} min-h-[60px] resize-y`}
              placeholder="Short summary..."
              value={mileDesc}
              onChange={(e) => setMileDesc(e.target.value)}
            />
            <button
              type="submit"
              className="gold-btn inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Milestone</span>
            </button>
          </form>

          <div className="space-y-2.5">
            {milestones.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"
              >
                <div className="min-w-0">
                  <p className="font-mono text-[10px] text-[#F1D57A]">
                    {item.period} • {item.type}
                  </p>
                  <p className="text-sm font-medium text-[#F8FAFC]">{item.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onChangeMilestones(milestones.filter((m) => m.id !== item.id));
                    onNotify('Deleted milestone.');
                  }}
                  aria-label={`Delete milestone ${item.title}`}
                  className="rounded-lg border border-white/10 p-1.5 text-[#94A3B8] hover:border-rose-400/45 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
