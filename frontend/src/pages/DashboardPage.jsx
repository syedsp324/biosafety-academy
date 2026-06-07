import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useUser, useLeaderboard, useCertProbability } from '../hooks/useQueries';
import { api } from '../utils/api';
import { Link } from 'react-router-dom';
import { useNotificationStore } from '../store/useNotificationStore';
import { useSSEStore } from '../store/useSSEStore';
import Card from '../design-system/components/Card';
import Badge from '../design-system/components/Badge';
import Progress from '../design-system/components/Progress';
import StatCard from '../design-system/components/StatCard';
import Tooltip from '../design-system/components/Tooltip';
import {
  Award,
  Zap,
  CheckCircle2,
  FileQuestion,
  TrendingUp,
  Clock,
  Compass,
  AlertTriangle,
  FileText,
  ShieldCheck,
  Flame,
  Brain
} from 'lucide-react';
import { clsx } from 'clsx';

const DashboardPage = () => {
  const { user } = useAuth();
  const { data: profile, refetch: refetchProfile } = useUser();
  const { data: standings } = useLeaderboard();
  const { notifications } = useNotificationStore();
  const { events, connect, disconnect } = useSSEStore();
  
  const [quizAttempts, setQuizAttempts] = useState([]);
  const [simAttempts, setSimAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Connect Server-Sent Events for live cohort activity updates
  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [quizzes, sims] = await Promise.all([
          api.get('/api/quiz/attempts'),
          api.get('/api/simulator/attempts')
        ]);
        setQuizAttempts(quizzes);
        setSimAttempts(sims);
      } catch (error) {
        console.error('Error fetching attempts history:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const quizCount = quizAttempts.length;
  const scenariosCompleted = simAttempts.length;

  let avgQuizScore = 0;
  if (quizCount > 0) {
    const total = quizAttempts.reduce((sum, item) => sum + (item.score || 0), 0);
    avgQuizScore = Math.round(total / quizCount);
  }

  // Calculate ML certification probability features
  const daysSinceReg = profile ? Math.max(1, Math.round((Date.now() - new Date(profile.createdAt || profile.lastActiveDate || Date.now()).getTime()) / (1000 * 60 * 60 * 24))) : 5;
  const studentFeatures = {
    avg_quiz_score: avgQuizScore,
    modules_completed: profile?.completedModules?.length || 0,
    scenarios_completed: scenariosCompleted,
    streak_days: profile?.streak || 0,
    xp_total: profile?.xp || 0,
    days_since_registration: daysSinceReg
  };

  const { data: certPrediction } = useCertProbability(studentFeatures, !loading && !!profile);

  // Aggregate daily XP for the contribution heatmap
  const getHeatmapData = () => {
    const dataMap = {};
    
    // Aggregate quizzes
    quizAttempts.forEach(q => {
      if (q.timestamp) {
        const dateStr = q.timestamp.split('T')[0];
        const xp = Math.round((q.score || 0) / 5);
        dataMap[dateStr] = (dataMap[dateStr] || 0) + xp;
      }
    });

    // Aggregate simulations
    simAttempts.forEach(s => {
      if (s.timestamp) {
        const dateStr = s.timestamp.split('T')[0];
        const xp = s.xpEarned || 15;
        dataMap[dateStr] = (dataMap[dateStr] || 0) + xp;
      }
    });

    // Generate last 364 days array (52 weeks)
    const dates = [];
    const today = new Date();
    for (let i = 363; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      dates.push({
        date: dateStr,
        xp: dataMap[dateStr] || 0
      });
    }
    return dates;
  };

  if (loading || !profile) {
    return (
      <div className="flex h-64 items-center justify-center text-[var(--color-text-secondary)] font-mono">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-[var(--color-teal)] rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-[var(--color-teal)] rounded-full animate-bounce [animation-delay:0.2s]"></div>
          <div className="w-2 h-2 bg-[var(--color-teal)] rounded-full animate-bounce [animation-delay:0.4s]"></div>
          <span>Loading Dashboard Operations...</span>
        </div>
      </div>
    );
  }

  const heatmap = getHeatmapData();
  const certProb = certPrediction ? Math.round(certPrediction.probability * 100) : 0;
  
  // Calculate certification days estimate using synthetic linear weights
  const daysEstimate = certPrediction 
    ? Math.max(0, Math.round((1 - certPrediction.probability) * 14)) 
    : 10;

  return (
    <div className="space-y-6">
      
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-[var(--color-text-primary)]">
            Welcome back, Operator {profile.name} 👋
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] font-medium">
            Clinical status: <span className="text-[var(--color-teal)] font-bold font-mono">ACTIVE SECURITY CLEARANCE</span>. Let's practice.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="teal" size="md">✨ Level {Math.floor(profile.xp / 100) + 1}</Badge>
          <Badge variant="amber" size="md">🔥 {profile.streak} Day Streak</Badge>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          label="Total Experience Points"
          value={profile.xp}
          delta="+25% this week"
          icon={<Zap size={16} />}
          color="teal"
          trend={[10, 45, 90, 110, 150, profile.xp]}
        />
        <StatCard
          label="Syllabus Completion"
          value={`${profile.completedModules?.length || 0} / 4`}
          delta={`${(profile.completedModules?.length || 0) * 25}% overall`}
          icon={<CheckCircle2 size={16} />}
          color="blue"
          trend={[0, 1, 2, profile.completedModules?.length || 0]}
        />
        <StatCard
          label="Average Quiz Performance"
          value={`${avgQuizScore}%`}
          delta={avgQuizScore >= 70 ? "Passing Grade" : "Below passing threshold"}
          icon={<FileQuestion size={16} />}
          color={avgQuizScore >= 70 ? "teal" : "amber"}
          trend={[60, 65, 75, avgQuizScore]}
        />
      </div>

      {/* Main Layout Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Cert Probability Gauge & Controls */}
        <div className="space-y-6">
          <Card variant="elevated" className="flex flex-col items-center justify-center p-6 text-center">
            <h3 className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-4">
              Certification Readiness (ML)
            </h3>
            
            {/* Circular Gauge */}
            <div className="relative w-36 h-36 flex items-center justify-center mb-4">
              <svg className="w-full h-full transform -rotate-90">
                {/* Track circle */}
                <circle cx="72" cy="72" r="62" stroke="var(--color-bg-elevated)" strokeWidth="8" fill="none" />
                {/* Fill circle */}
                <circle
                  cx="72"
                  cy="72"
                  r="62"
                  stroke={certProb >= 70 ? 'var(--color-teal)' : certProb >= 40 ? 'var(--color-amber)' : 'var(--color-red)'}
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={2 * Math.PI * 62}
                  strokeDashoffset={2 * Math.PI * 62 * (1 - certProb / 100)}
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-3xl font-display font-bold text-[var(--color-text-primary)]">
                  {certProb}%
                </span>
                <span className="text-[10px] font-mono text-[var(--color-text-secondary)]">Probability</span>
              </div>
            </div>

            <div className="w-full text-left space-y-3">
              <div className="flex justify-between items-center text-xs font-mono border-b border-[var(--color-border)]/50 pb-2">
                <span className="text-[var(--color-text-secondary)]">Est. Days to Certify:</span>
                <span className="font-bold text-[var(--color-text-primary)]">{daysEstimate} days</span>
              </div>
              
              {certPrediction?.risk_factors && (
                <div>
                  <h4 className="text-[10px] font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-1">
                    Risk Factors Identified
                  </h4>
                  <ul className="space-y-1">
                    {certPrediction.risk_factors.map((f, i) => (
                      <li key={i} className="text-xs text-[var(--color-red)] flex items-start gap-1 font-medium">
                        <AlertTriangle size={12} className="shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </Card>

          {/* Quick Tasks */}
          <Card variant="default">
            <h3 className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-3">
              Resume Operations
            </h3>
            <div className="space-y-2">
              <Link
                to="/simulator"
                className="flex items-center gap-3 p-3 rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] border border-[var(--color-border)] hover:bg-[var(--color-bg-overlay)] transition-colors text-sm"
              >
                <div className="p-1.5 rounded bg-[var(--color-red-dim)] text-[var(--color-red)]">
                  <Brain size={14} />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-xs text-[var(--color-text-primary)]">AI Emergency Simulator</h4>
                  <p className="text-[10px] text-[var(--color-text-secondary)] truncate">Practice biological spill response scenarios</p>
                </div>
              </Link>
              
              <Link
                to="/quiz"
                className="flex items-center gap-3 p-3 rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] border border-[var(--color-border)] hover:bg-[var(--color-bg-overlay)] transition-colors text-sm"
              >
                <div className="p-1.5 rounded bg-[rgba(61,155,233,0.1)] text-[var(--color-blue)]">
                  <FileQuestion size={14} />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-xs text-[var(--color-text-primary)]">Adaptive Quiz Assessment</h4>
                  <p className="text-[10px] text-[var(--color-text-secondary)] truncate">Test your PPE sequence compliance</p>
                </div>
              </Link>
            </div>
          </Card>
        </div>

        {/* Center & Right Columns */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Heatmap Section */}
          <Card variant="default" className="overflow-x-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider">
                XP Contribution History
              </h3>
              <span className="text-[10px] font-mono text-[var(--color-teal)] font-bold">52-Week Grid</span>
            </div>
            
            {/* Contribution Heatmap */}
            <div className="flex gap-1 overflow-x-auto pb-2 min-w-[500px]">
              <div className="grid grid-flow-col grid-rows-7 gap-1">
                {heatmap.map((day, idx) => {
                  const xp = day.xp;
                  const intensityClass = 
                    xp === 0 ? 'bg-[var(--color-bg-elevated)] border border-[var(--color-border)]/20' :
                    xp <= 10 ? 'bg-[rgba(0,212,170,0.2)]' :
                    xp <= 25 ? 'bg-[rgba(0,212,170,0.4)]' :
                    xp <= 50 ? 'bg-[rgba(0,212,170,0.7)]' :
                    'bg-[var(--color-teal)] shadow-[var(--shadow-glow-teal)]';
                    
                  return (
                    <Tooltip key={idx} content={`${day.date}: ${xp} XP earned`}>
                      <div className={clsx("w-2.5 h-2.5 rounded-[1px] transition-colors", intensityClass)} />
                    </Tooltip>
                  );
                })}
              </div>
            </div>
            <div className="flex justify-between items-center text-[10px] font-mono text-[var(--color-text-secondary)] mt-2">
              <span>364 Days Ago</span>
              <div className="flex items-center gap-1.5">
                <span>Less</span>
                <div className="w-2.5 h-2.5 bg-[var(--color-bg-elevated)] rounded-[1px]" />
                <div className="w-2.5 h-2.5 bg-[rgba(0,212,170,0.3)] rounded-[1px]" />
                <div className="w-2.5 h-2.5 bg-[rgba(0,212,170,0.6)] rounded-[1px]" />
                <div className="w-2.5 h-2.5 bg-[var(--color-teal)] rounded-[1px]" />
                <span>More</span>
              </div>
              <span>Today</span>
            </div>
          </Card>

          {/* Bottom Grid: Live Feed & Leaderboard Standings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Live Cohort feed */}
            <Card variant="default">
              <h3 className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-[var(--color-teal)] rounded-full animate-ping"></span>
                Live Cohort Activity
              </h3>
              <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                {events.length === 0 ? (
                  <div className="text-center py-12 text-xs font-mono text-[var(--color-text-muted)]">
                    Waiting for training streams...
                  </div>
                ) : (
                  events.map((e) => (
                    <div key={e.id} className="text-xs font-mono border-b border-[var(--color-border)]/30 pb-2 flex flex-col gap-1">
                      <div className="flex justify-between text-[var(--color-text-secondary)]">
                        <span className="font-bold text-[var(--color-text-primary)]">{e.name}</span>
                        <span>{new Date(e.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="text-[var(--color-text-muted)] text-[11px]">
                        {e.type === 'quiz' ? (
                          <span>Completed Quiz <strong className="text-[var(--color-blue)]">{e.moduleTitle}</strong> scoring <strong className="text-white">{e.score}%</strong> (+{e.xpEarned} XP)</span>
                        ) : (
                          <span>Completed Simulator Scenario <strong className="text-[var(--color-red)]">{e.scenarioTitle}</strong> with grade <strong className="text-white">{e.grade}</strong> (+{e.xpEarned} XP)</span>
                        )}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </Card>

            {/* Leaderboard Standing */}
            <Card variant="default">
              <h3 className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-4">
                Top Performers
              </h3>
              <div className="space-y-3">
                {standings?.slice(0, 5).map((player, idx) => (
                  <div key={player.uid} className="flex justify-between items-center text-xs font-mono border-b border-[var(--color-border)]/30 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[var(--color-text-muted)] w-4 font-bold">{idx + 1}.</span>
                      <span className={clsx("font-medium", player.uid === profile.uid ? "text-[var(--color-teal)] font-bold" : "text-[var(--color-text-primary)]")}>
                        {player.name}
                      </span>
                    </div>
                    <span className="text-[var(--color-text-secondary)] font-bold">{player.xp} XP</span>
                  </div>
                ))}
              </div>
            </Card>

          </div>

        </div>

      </div>

    </div>
  );
};

export default DashboardPage;
