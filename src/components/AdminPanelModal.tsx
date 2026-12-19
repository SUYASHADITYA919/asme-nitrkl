import { useState, type FormEvent } from 'react';
import { Lock, RotateCcw, Trash2, X } from 'lucide-react';
import type {
  AchievementItem,
  AchievementOutcome,
  ClubDatabase,
  FleetMember,
  TeamId,
} from '../types/club';

interface AdminPanelModalProps {
  open: boolean;
  onClose: () => void;
  db: ClubDatabase;
  onAddAchievement: (item: AchievementItem) => void;
  onDeleteAchievement: (id: string) => void;
  onAddMember: (member: FleetMember) => void;
  onDeleteMember: (id: string) => void;
  onDeleteApplication: (id: string) => void;
  onResetDemoData: () => void;
}

const DEMO_PIN = '2026';

export function AdminPanelModal({
  open,
  onClose,
  db,
  onAddAchievement,
  onDeleteAchievement,
  onAddMember,
  onDeleteMember,
  onDeleteApplication,
  onResetDemoData,
}: AdminPanelModalProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState<'achievements' | 'members' | 'applications'>(
    'achievements'
  );

  // Add Achievement form state
  const [achYear, setAchYear] = useState('2026');
  const [achEvent, setAchEvent] = useState('ASME EFX · EHPVC');
  const [achTeam, setAchTeam] = useState<TeamId>('bluestreak');
  const [achTitle, setAchTitle] = useState('');
  const [achOutcome, setAchOutcome] = useState<AchievementOutcome>('Win');
  const [achResult, setAchResult] = useState('');
  const [achNote, setAchNote] = useState('');

  // Add Member form state
  const [memName, setMemName] = useState('');
  const [memRole, setMemRole] = useState('');
  const [memTeam, setMemTeam] = useState<TeamId>('bluestreak');
  const [memYear, setMemYear] = useState('Second Year');
  const [memSpec, setMemSpec] = useState('');

  if (!open) return null;

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === DEMO_PIN) {
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError('Incorrect coordinator PIN. Use 2026 for this local workspace.');
    }
  };

  const submitAchievement = (e: FormEvent) => {
    e.preventDefault();
    if (!achTitle.trim() || !achResult.trim()) return;
    onAddAchievement({
      id: `ach-${Date.now()}`,
      year: Number(achYear) || 2026,
      event: achEvent.trim() || 'ASME Event',
      team: achTeam,
      title: achTitle.trim(),
      outcome: achOutcome,
      result: achResult.trim(),
      note: achNote.trim() || 'Added via Section Admin Portal.',
    });
    setAchTitle('');
    setAchResult('');
    setAchNote('');
  };

  const submitMember = (e: FormEvent) => {
    e.preventDefault();
    if (!memName.trim() || !memRole.trim()) return;
    onAddMember({
      id: `mem-${Date.now()}`,
      name: memName.trim(),
      role: memRole.trim(),
      division: memTeam,
      year: memYear,
      specialty: memSpec.trim() || 'Mechanical Systems',
    });
    setMemName('');
    setMemRole('');
    setMemSpec('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ASME Admin Portal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-[#12161D] border border-white/15 rounded-[4px] overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#E6EAF0]">Section Admin Portal</h2>
            <p className="text-xs text-[#98A2B3]">
              Manage achievements, roster members, and Join Us submissions (saved locally)
            </p>
          </div>
          <button
            type="button"
            aria-label="Close admin portal"
            onClick={onClose}
            className="w-8 h-8 inline-flex items-center justify-center text-[#98A2B3] hover:text-[#E6EAF0] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!unlocked ? (
          <form onSubmit={handleUnlock} className="p-8 sm:p-12 max-w-md mx-auto w-full text-center">
            <div className="w-12 h-12 mx-auto rounded-[4px] bg-[#181D26] border border-white/15 flex items-center justify-center mb-4 text-[#1D7BE8]">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#E6EAF0]">Coordinator Access</h3>
            <p className="mt-1.5 text-xs text-[#98A2B3]">
              Enter the local workspace PIN to edit section records (demo PIN: 2026).
            </p>
            <input
              type="password"
              aria-label="Coordinator PIN"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter PIN"
              className="mt-5 w-full px-3 py-2.5 text-center font-mono-tabular text-sm bg-[#0B0D11] border border-white/15 rounded-[4px] text-[#E6EAF0] focus:outline-none focus:border-[#1D7BE8]"
            />
            {pinError && <p className="mt-2 text-xs text-[#E57373]">{pinError}</p>}
            <button
              type="submit"
              className="mt-4 w-full px-5 py-2.5 text-xs font-semibold text-white bg-[#1D7BE8] hover:bg-[#368EF0] rounded-[4px] cursor-pointer"
            >
              Unlock Portal
            </button>
          </form>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-1 bg-[#0B0D11] border border-white/10 p-1 rounded-[4px]">
                <button
                  type="button"
                  onClick={() => setActiveTab('achievements')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-[3px] cursor-pointer ${
                    activeTab === 'achievements'
                      ? 'bg-[#1D7BE8] text-white'
                      : 'text-[#98A2B3] hover:text-[#E6EAF0]'
                  }`}
                >
                  Achievements ({db.achievements.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('members')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-[3px] cursor-pointer ${
                    activeTab === 'members'
                      ? 'bg-[#1D7BE8] text-white'
                      : 'text-[#98A2B3] hover:text-[#E6EAF0]'
                  }`}
                >
                  Fleet ({db.members.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('applications')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-[3px] cursor-pointer ${
                    activeTab === 'applications'
                      ? 'bg-[#1D7BE8] text-white'
                      : 'text-[#98A2B3] hover:text-[#E6EAF0]'
                  }`}
                >
                  Applications ({db.applications.length})
                </button>
              </div>

              <button
                type="button"
                onClick={onResetDemoData}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#98A2B3] border border-white/15 rounded-[4px] hover:text-[#E6EAF0] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset defaults
              </button>
            </div>

            {activeTab === 'achievements' && (
              <div className="space-y-6">
                <form
                  onSubmit={submitAchievement}
                  className="bg-[#0B0D11] border border-white/10 rounded-[4px] p-4 grid sm:grid-cols-3 gap-3"
                >
                  <input
                    type="number"
                    value={achYear}
                    onChange={(e) => setAchYear(e.target.value)}
                    placeholder="Year"
                    className="px-3 py-2 text-xs bg-[#12161D] border border-white/15 rounded-[4px] text-[#E6EAF0]"
                  />
                  <input
                    type="text"
                    value={achEvent}
                    onChange={(e) => setAchEvent(e.target.value)}
                    placeholder="Event (e.g. ASME EFX)"
                    className="px-3 py-2 text-xs bg-[#12161D] border border-white/15 rounded-[4px] text-[#E6EAF0]"
                  />
                  <select
                    value={achTeam}
                    onChange={(e) => setAchTeam(e.target.value as TeamId)}
                    className="px-3 py-2 text-xs bg-[#12161D] border border-white/15 rounded-[4px] text-[#E6EAF0]"
                  >
                    <option value="bluestreak">BlueStreak</option>
                    <option value="blueprint">BluePrint</option>
                    <option value="bluebird">BlueBird</option>
                    <option value="core">Core Team</option>
                  </select>
                  <input
                    type="text"
                    value={achTitle}
                    onChange={(e) => setAchTitle(e.target.value)}
                    placeholder="Record Title"
                    required
                    className="px-3 py-2 text-xs bg-[#12161D] border border-white/15 rounded-[4px] text-[#E6EAF0] sm:col-span-2"
                  />
                  <select
                    value={achOutcome}
                    onChange={(e) => setAchOutcome(e.target.value as AchievementOutcome)}
                    className="px-3 py-2 text-xs bg-[#12161D] border border-white/15 rounded-[4px] text-[#E6EAF0]"
                  >
                    <option value="Win">Win</option>
                    <option value="Milestone">Milestone</option>
                    <option value="Debut">Debut</option>
                    <option value="Lesson">Lesson</option>
                  </select>
                  <input
                    type="text"
                    value={achResult}
                    onChange={(e) => setAchResult(e.target.value)}
                    placeholder="Result (e.g. 1st Place / Gold)"
                    required
                    className="px-3 py-2 text-xs bg-[#12161D] border border-white/15 rounded-[4px] text-[#E6EAF0]"
                  />
                  <input
                    type="text"
                    value={achNote}
                    onChange={(e) => setAchNote(e.target.value)}
                    placeholder="Short engineering note"
                    className="px-3 py-2 text-xs bg-[#12161D] border border-white/15 rounded-[4px] text-[#E6EAF0]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#1D7BE8] hover:bg-[#368EF0] rounded-[4px] cursor-pointer"
                  >
                    Add Achievement
                  </button>
                </form>

                <div className="divide-y divide-white/10 border border-white/10 rounded-[4px]">
                  {db.achievements.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 px-4 py-3 text-xs"
                    >
                      <div>
                        <p className="text-[#E6EAF0] font-medium">
                          {item.year} · {item.title}
                        </p>
                        <p className="text-[#98A2B3] mt-0.5">
                          {item.event} · {item.result}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Delete ${item.title}`}
                        onClick={() => onDeleteAchievement(item.id)}
                        className="p-1.5 text-[#98A2B3] hover:text-[#E57373] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'members' && (
              <div className="space-y-6">
                <form
                  onSubmit={submitMember}
                  className="bg-[#0B0D11] border border-white/10 rounded-[4px] p-4 grid sm:grid-cols-3 gap-3"
                >
                  <input
                    type="text"
                    value={memName}
                    onChange={(e) => setMemName(e.target.value)}
                    placeholder="Member Name"
                    required
                    className="px-3 py-2 text-xs bg-[#12161D] border border-white/15 rounded-[4px] text-[#E6EAF0]"
                  />
                  <input
                    type="text"
                    value={memRole}
                    onChange={(e) => setMemRole(e.target.value)}
                    placeholder="Role (e.g. Chassis Lead)"
                    required
                    className="px-3 py-2 text-xs bg-[#12161D] border border-white/15 rounded-[4px] text-[#E6EAF0]"
                  />
                  <select
                    value={memTeam}
                    onChange={(e) => setMemTeam(e.target.value as TeamId)}
                    className="px-3 py-2 text-xs bg-[#12161D] border border-white/15 rounded-[4px] text-[#E6EAF0]"
                  >
                    <option value="bluestreak">BlueStreak</option>
                    <option value="blueprint">BluePrint</option>
                    <option value="bluebird">BlueBird</option>
                    <option value="core">Core Team</option>
                  </select>
                  <input
                    type="text"
                    value={memYear}
                    onChange={(e) => setMemYear(e.target.value)}
                    placeholder="Year (e.g. Third Year)"
                    className="px-3 py-2 text-xs bg-[#12161D] border border-white/15 rounded-[4px] text-[#E6EAF0]"
                  />
                  <input
                    type="text"
                    value={memSpec}
                    onChange={(e) => setMemSpec(e.target.value)}
                    placeholder="Specialty"
                    className="px-3 py-2 text-xs bg-[#12161D] border border-white/15 rounded-[4px] text-[#E6EAF0]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#1D7BE8] hover:bg-[#368EF0] rounded-[4px] cursor-pointer"
                  >
                    Add Member
                  </button>
                </form>

                <div className="divide-y divide-white/10 border border-white/10 rounded-[4px]">
                  {db.members.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-4 px-4 py-3 text-xs"
                    >
                      <div>
                        <p className="text-[#E6EAF0] font-medium">
                          {m.name} · {m.role}
                        </p>
                        <p className="text-[#98A2B3] mt-0.5">
                          {m.division} · {m.year} · {m.specialty}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${m.name}`}
                        onClick={() => onDeleteMember(m.id)}
                        className="p-1.5 text-[#98A2B3] hover:text-[#E57373] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'applications' && (
              <div className="border border-white/10 rounded-[4px] divide-y divide-white/10">
                {db.applications.length === 0 ? (
                  <p className="p-8 text-center text-sm text-[#98A2B3]">
                    No Join Us applications submitted yet.
                  </p>
                ) : (
                  db.applications.map((app) => (
                    <div key={app.id} className="p-4 flex items-start justify-between gap-4 text-xs">
                      <div>
                        <p className="text-sm font-semibold text-[#E6EAF0]">
                          {app.fullName}{' '}
                          <span className="font-mono-tabular text-xs font-normal text-[#98A2B3]">
                            ({app.rollNumber})
                          </span>
                        </p>
                        <p className="mt-0.5 text-[#98A2B3]">
                          {app.branch} · {app.preferredTeam} · {app.email} · {app.submittedAt}
                        </p>
                        <p className="mt-2 text-[#E6EAF0]/90 leading-relaxed">{app.motivation}</p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Delete application from ${app.fullName}`}
                        onClick={() => onDeleteApplication(app.id)}
                        className="p-1.5 text-[#98A2B3] hover:text-[#E57373] cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
