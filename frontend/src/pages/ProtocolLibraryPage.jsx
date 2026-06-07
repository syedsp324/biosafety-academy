import React, { useState, useEffect } from 'react';
import { useProtocols } from '../hooks/useQueries';
import Card from '../design-system/components/Card';
import Badge from '../design-system/components/Badge';
import Button from '../design-system/components/Button';
import Progress from '../design-system/components/Progress';
import Tooltip from '../design-system/components/Tooltip';
import { 
  BookOpen, 
  Search, 
  Clock, 
  Play, 
  Pause, 
  RotateCcw, 
  Printer, 
  CheckCircle, 
  AlertCircle,
  ChevronDown,
  ChevronUp,
  FileText
} from 'lucide-react';
import { toast } from 'sonner';

export const ProtocolLibraryPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBsl, setSelectedBsl] = useState('');
  
  const [expandedSop, setExpandedSop] = useState(null);
  const [checklist, setChecklist] = useState({}); // key: sopId-materialName -> boolean
  const [activeTimer, setActiveTimer] = useState(null); // { sopId, stepNum, secondsLeft, totalSeconds, isRunning }

  const filters = {
    query: searchQuery,
    category: selectedCategory,
    bsl: selectedBsl
  };

  const { data: protocols = [], isLoading } = useProtocols(filters);

  // Timer logic
  useEffect(() => {
    let interval = null;
    if (activeTimer && activeTimer.isRunning && activeTimer.secondsLeft > 0) {
      interval = setInterval(() => {
        setActiveTimer(prev => {
          if (!prev) return null;
          if (prev.secondsLeft <= 1) {
            clearInterval(interval);
            toast.success(`⏱️ Protocol Timer Complete: Step ${prev.stepNum} finished!`, {
              description: 'Please proceed with the next step of the protocol.',
              duration: 6000
            });
            return null;
          }
          return {
            ...prev,
            secondsLeft: prev.secondsLeft - 1
          };
        });
      }, 1000);
    } else if (activeTimer && activeTimer.secondsLeft === 0) {
      setActiveTimer(null);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeTimer]);

  const handleStartTimer = (sopId, stepNum, seconds) => {
    setActiveTimer({
      sopId,
      stepNum,
      secondsLeft: seconds,
      totalSeconds: seconds,
      isRunning: true
    });
    toast.info(`⏱️ Timer started for Step ${stepNum} (${Math.round(seconds / 60)} minutes)`);
  };

  const handlePauseTimer = () => {
    if (activeTimer) {
      setActiveTimer(prev => ({ ...prev, isRunning: false }));
      toast.info('⏱️ Timer paused');
    }
  };

  const handleResumeTimer = () => {
    if (activeTimer) {
      setActiveTimer(prev => ({ ...prev, isRunning: true }));
      toast.info('⏱️ Timer resumed');
    }
  };

  const handleResetTimer = () => {
    setActiveTimer(null);
    toast.info('⏱️ Timer reset');
  };

  const handleToggleChecklist = (sopId, material) => {
    const key = `${sopId}-${material}`;
    setChecklist(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handlePrint = (sop) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>${sop.title} - Biosafety Protocol</title>
          <style>
            body { font-family: monospace; padding: 2rem; color: #1a1a1a; background: white; }
            h1 { border-bottom: 2px solid #00d4aa; padding-bottom: 0.5rem; }
            .meta { margin-bottom: 1.5rem; color: #666; font-size: 0.9rem; }
            .materials { background: #f9f9f9; padding: 1rem; border-left: 4px solid #f97316; margin-bottom: 1.5rem; }
            .steps { margin-bottom: 1.5rem; }
            .step-item { margin-bottom: 1rem; padding-bottom: 1rem; border-bottom: 1px dotted #ccc; }
            .critical { color: #ef4444; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>🛡️ ${sop.title}</h1>
          <div class="meta">
            <strong>Category:</strong> ${sop.category} | 
            <strong>Version:</strong> ${sop.version} | 
            <strong>Last Updated:</strong> ${sop.last_updated}
          </div>
          <div class="materials">
            <h3>Required Materials:</h3>
            <ul>
              ${sop.materials_required.map(m => `<li>${m}</li>`).join('')}
            </ul>
          </div>
          <div class="steps">
            <h3>Standard Operating Steps:</h3>
            <ol>
              ${sop.steps.map(s => `
                <li class="step-item">
                  ${s.action} 
                  ${s.critical ? '<span class="critical">[CRITICAL STEP]</span>' : ''}
                  ${s.timing_seconds ? `(${Math.round(s.timing_seconds / 60)} minutes)` : ''}
                </li>
              `).join('')}
            </ol>
          </div>
          <div>
            <h3>References:</h3>
            <ul>
              ${sop.references.map(r => `<li>${r}</li>`).join('')}
            </ul>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const getTimerPercentage = () => {
    if (!activeTimer) return 0;
    return Math.round(((activeTimer.totalSeconds - activeTimer.secondsLeft) / activeTimer.totalSeconds) * 100);
  };

  const formatTimerTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const categories = [
    'Emergency Response',
    'Waste Management',
    'Decontamination',
    'PPE Procedures',
    'Biosafety Level-Specific'
  ];

  return (
    <div className="space-y-6 animate-fadeIn font-space">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-[var(--color-text-primary)] leading-tight flex items-center gap-2">
            <BookOpen className="text-[var(--color-teal)] h-6 w-6" />
            Biosafety Protocol Library
          </h1>
          <p className="text-xs md:text-sm text-[var(--color-text-secondary)] mt-0.5">
            Standard Operating Procedures (SOPs) and biological hazard containment guidelines.
          </p>
        </div>
      </div>

      {/* Floating Active Timer Widget */}
      {activeTimer && (
        <div className="fixed bottom-6 right-6 z-50 w-80 bg-[var(--color-bg-elevated)] border border-[var(--color-teal)] rounded-[var(--radius-lg)] p-4 shadow-[var(--shadow-glow-teal)] animate-slideUp text-[var(--color-text-primary)]">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <Clock className="text-[var(--color-teal)] h-4 w-4 animate-pulse" />
              <span className="text-xs font-bold font-mono text-[var(--color-teal)]">Active Step Timer</span>
            </div>
            <span className="text-[10px] font-semibold text-[var(--color-text-secondary)]">Step {activeTimer.stepNum}</span>
          </div>
          <div className="text-center my-3">
            <div className="text-3xl font-mono font-bold tracking-wider text-[var(--color-text-primary)]">
              {formatTimerTime(activeTimer.secondsLeft)}
            </div>
            <Progress value={getTimerPercentage()} variant="primary" className="h-1.5 mt-2" />
          </div>
          <div className="flex justify-center gap-2 mt-3">
            {activeTimer.isRunning ? (
              <Button size="sm" variant="secondary" onClick={handlePauseTimer}>
                <Pause className="h-3 w-3 mr-1" /> Pause
              </Button>
            ) : (
              <Button size="sm" variant="primary" onClick={handleResumeTimer}>
                <Play className="h-3 w-3 mr-1" /> Resume
              </Button>
            )}
            <Button size="sm" variant="ghost" className="text-[var(--color-red)] hover:bg-red-500/10" onClick={handleResetTimer}>
              <RotateCcw className="h-3 w-3 mr-1" /> Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Filters and Search */}
      <Card variant="default" className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        {/* Search */}
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] h-4 w-4" />
          <input
            type="text"
            placeholder="Search protocols by title, tag, or steps..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[var(--color-teal)] text-[var(--color-text-primary)]"
          />
        </div>

        {/* Category Filter */}
        <div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] px-3 py-2 text-sm focus:outline-none focus:border-[var(--color-teal)] text-[var(--color-text-primary)]"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* BSL Level Filter */}
        <div>
          <select
            value={selectedBsl}
            onChange={(e) => setSelectedBsl(e.target.value)}
            className="w-full bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] px-3 py-2 text-sm focus:outline-none focus:border-[var(--color-teal)] text-[var(--color-text-primary)]"
          >
            <option value="">All BSL Levels</option>
            <option value="1">BSL-1</option>
            <option value="2">BSL-2</option>
            <option value="3">BSL-3</option>
          </select>
        </div>
      </Card>

      {/* Protocols List */}
      {isLoading ? (
        <div className="flex h-48 items-center justify-center">
          <div className="flex gap-1.5 items-center justify-center text-[var(--color-text-secondary)] text-xs font-semibold">
            <div className="w-2 h-2 bg-[var(--color-teal)] rounded-full animate-ping"></div>
            Loading protocol registries...
          </div>
        </div>
      ) : protocols.length === 0 ? (
        <Card variant="default" className="text-center py-12">
          <AlertCircle className="mx-auto h-12 w-12 text-[var(--color-text-secondary)] opacity-50 mb-3" />
          <h3 className="text-sm font-bold text-[var(--color-text-primary)]">No protocols found</h3>
          <p className="text-xs text-[var(--color-text-secondary)] mt-1">Try adjusting your filters or search keywords.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {protocols.map((sop) => {
            const isExpanded = expandedSop === sop.id;
            return (
              <Card 
                key={sop.id} 
                variant={isExpanded ? "elevated" : "default"} 
                className="overflow-hidden p-0 border-[var(--color-border)]"
              >
                {/* Header Summary */}
                <div 
                  onClick={() => setExpandedSop(isExpanded ? null : sop.id)}
                  className="p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 cursor-pointer hover:bg-[var(--color-bg-elevated)]/50 transition-all duration-200"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {sop.bsl_levels.map((lvl) => (
                        <Badge key={lvl} variant={`bsl${lvl}`}>BSL-{lvl}</Badge>
                      ))}
                      <Badge variant="neutral">{sop.category}</Badge>
                      <span className="text-[10px] font-mono text-[var(--color-text-secondary)]">ID: {sop.id}</span>
                    </div>
                    <h3 className="text-base font-bold text-[var(--color-text-primary)]">{sop.title}</h3>
                  </div>

                  <div className="flex items-center gap-3 self-stretch md:self-auto justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-[var(--color-border)]">
                    <span className="text-[11px] text-[var(--color-text-secondary)] font-mono">
                      v{sop.version} • {sop.last_updated}
                    </span>
                    <Button size="sm" variant="ghost" className="p-1.5 rounded-full hover:bg-[var(--color-bg-surface)]">
                      {isExpanded ? <ChevronUp className="h-4 w-4 text-[var(--color-text-primary)]" /> : <ChevronDown className="h-4 w-4 text-[var(--color-text-primary)]" />}
                    </Button>
                  </div>
                </div>

                {/* Expanded Details Accordion */}
                {isExpanded && (
                  <div className="border-t border-[var(--color-border)] p-6 bg-[var(--color-bg-surface)]/30 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      
                      {/* Left: Materials Checklist */}
                      <div className="space-y-3 bg-[var(--color-bg-elevated)]/40 p-4 rounded-[var(--radius-md)] border border-[var(--color-border)]">
                        <h4 className="text-xs font-bold font-mono text-[var(--color-teal)] uppercase tracking-wider flex items-center gap-1.5">
                          <CheckCircle className="h-4 w-4" /> Required Materials Checklist
                        </h4>
                        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                          {sop.materials_required.map((mat) => {
                            const isChecked = checklist[`${sop.id}-${mat}`] || false;
                            return (
                              <label 
                                key={mat} 
                                className="flex items-center gap-2 text-xs text-[var(--color-text-primary)] cursor-pointer select-none hover:text-[var(--color-teal)]"
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => handleToggleChecklist(sop.id, mat)}
                                  className="rounded border-[var(--color-border)] text-[var(--color-teal)] focus:ring-[var(--color-teal)] bg-[var(--color-bg-surface)]"
                                />
                                <span className={isChecked ? "line-through text-[var(--color-text-secondary)]" : ""}>
                                  {mat}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      {/* Right 2 cols: Step details */}
                      <div className="md:col-span-2 space-y-4">
                        <div className="flex justify-between items-center">
                          <h4 className="text-xs font-bold font-mono text-[var(--color-teal)] uppercase tracking-wider flex items-center gap-1.5">
                            <FileText className="h-4 w-4" /> Standard Operating Steps
                          </h4>
                          <Button 
                            size="sm" 
                            variant="secondary" 
                            onClick={() => handlePrint(sop)}
                            className="h-8 text-xs font-semibold gap-1.5"
                          >
                            <Printer className="h-3.5 w-3.5" /> Print SOP Guide
                          </Button>
                        </div>

                        <div className="space-y-3 font-space">
                          {sop.steps.map((st) => (
                            <div 
                              key={st.step} 
                              className={`p-3 rounded-[var(--radius-md)] border flex gap-3 items-start transition-all duration-200 ${
                                st.critical 
                                  ? 'bg-[var(--color-red-dim)]/5 border-[rgba(255,71,87,0.15)]' 
                                  : 'bg-[var(--color-bg-elevated)]/20 border-[var(--color-border)]'
                              }`}
                            >
                              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold shrink-0 mt-0.5 ${
                                st.critical 
                                  ? 'bg-[var(--color-red)] text-white' 
                                  : 'bg-[var(--color-bg-surface)] border border-[var(--color-border-strong)] text-[var(--color-text-primary)]'
                              }`}>
                                {st.step}
                              </span>

                              <div className="flex-1 space-y-1.5">
                                <p className="text-xs leading-relaxed text-[var(--color-text-primary)]">
                                  {st.action}
                                  {st.critical && (
                                    <span className="ml-1.5 inline-flex items-center text-[9px] font-bold text-[var(--color-red)] uppercase tracking-wide">
                                      ⚠️ [Critical Step]
                                    </span>
                                  )}
                                </p>

                                {st.timing_seconds && (
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-mono text-[var(--color-text-secondary)] flex items-center gap-1">
                                      <Clock className="h-3 w-3" />
                                      Required time: {Math.round(st.timing_seconds / 60)} minutes
                                    </span>
                                    {(!activeTimer || activeTimer.sopId !== sop.id || activeTimer.stepNum !== st.step) ? (
                                      <button
                                        onClick={() => handleStartTimer(sop.id, st.step, st.timing_seconds)}
                                        className="text-[9px] font-bold uppercase font-mono tracking-wider text-[var(--color-teal)] hover:underline flex items-center gap-0.5 cursor-pointer"
                                      >
                                        <Play className="h-2 w-2" /> Start Countdown
                                      </button>
                                    ) : (
                                      <span className="text-[9px] font-bold uppercase font-mono text-[var(--color-teal)] animate-pulse">
                                        Active Timer running...
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>

                    {/* Bottom: References & Tags */}
                    <div className="pt-4 border-t border-[var(--color-border)] flex flex-col sm:flex-row justify-between gap-4 text-xs">
                      <div>
                        <span className="text-[10px] font-bold font-mono text-[var(--color-text-secondary)] uppercase block mb-1">References:</span>
                        <ul className="list-disc list-inside text-[11px] text-[var(--color-text-secondary)] space-y-0.5">
                          {sop.references?.map((ref, i) => (
                            <li key={i}>{ref}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex flex-wrap gap-1.5 items-end">
                        {sop.tags?.map((tag) => (
                          <span 
                            key={tag} 
                            className="bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-[var(--color-text-secondary)] px-2 py-0.5 rounded-full text-[10px] font-semibold"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ProtocolLibraryPage;
