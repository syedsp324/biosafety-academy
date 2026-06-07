import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { Navigate } from 'react-router-dom';

const AdminPage = () => {
  const { user } = useAuth();
  
  const [metrics, setMetrics] = useState(null);
  const [researchData, setResearchData] = useState([]);
  const [researchAnalytics, setResearchAnalytics] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');
  
  const [adminTab, setAdminTab] = useState('registry'); // 'registry' or 'research'

  useEffect(() => {
    if (user?.isAdmin) {
      const fetchAdminData = async () => {
        try {
          const [metricsRes, analyticsRes, datasetRes] = await Promise.all([
            api.get('/api/admin/metrics'),
            api.get('/api/admin/research-analytics'),
            api.get('/api/admin/research-dataset')
          ]);
          setMetrics(metricsRes);
          setResearchAnalytics(analyticsRes);
          setResearchData(datasetRes);
        } catch (err) {
          setError(err.message || 'Failed to load admin metrics.');
        } finally {
          setLoading(false);
        }
      };
      
      fetchAdminData();
    } else {
      setLoading(false);
    }
  }, [user]);

  // Protect route
  if (!user?.isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <div className="flex gap-1.5 items-center justify-center text-biosafe-muted text-xs font-semibold">
          <div className="w-2 h-2 bg-biosafe-red rounded-full animate-ping"></div>
          Syncing administration registry...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-biosafe-red-light border border-red-200 text-biosafe-red rounded-biosafe-lg text-xs font-semibold">
        ⚠️ Error loading admin panel: {error}
      </div>
    );
  }

  // Export JSON file
  const handleExportJSON = () => {
    setExporting(true);
    try {
      const dataStr = JSON.stringify(researchData, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `biosafe_anonymized_research_dataset_${Date.now()}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('JSON export failed: ' + err.message);
    } finally {
      setExporting(false);
    }
  };

  // Export CSV file
  const handleExportCSV = () => {
    setExporting(true);
    try {
      const headers = ['researchUid', 'eventType', 'department', 'semester', 'timestamp', 'score', 'grade', 'moduleId', 'recommendedBsl', 'riskScore'];
      const csvRows = [headers.join(',')];

      researchData.forEach(row => {
        const details = row.details || {};
        const csvLine = [
          row.researchUid || '',
          row.eventType || '',
          `"${row.department || ''}"`,
          `"${row.semester || ''}"`,
          row.timestamp || '',
          details.score !== undefined ? details.score : '',
          details.grade || '',
          details.moduleId || '',
          details.recommendedBsl || '',
          details.riskScore !== undefined ? details.riskScore : ''
        ];
        csvRows.push(csvLine.join(','));
      });

      const csvContent = csvRows.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `biosafe_anonymized_research_dataset_${Date.now()}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('CSV export failed: ' + err.message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn font-space">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-biosafe-text leading-tight">Academic Administrator Panel</h1>
        <p className="text-xs md:text-sm text-biosafe-muted mt-0.5">
          Overview of student cohort progress, most missed questions, and pseudonymous research dataset exports.
        </p>
      </div>

      {/* Admin Tab buttons */}
      <div className="border-b border-biosafe-border">
        <div className="flex gap-4">
          <button
            onClick={() => setAdminTab('registry')}
            className={`pb-2.5 text-xs md:text-sm font-bold border-b-2 cursor-pointer transition-all ${
              adminTab === 'registry' 
                ? 'border-biosafe-green text-biosafe-green-dark' 
                : 'border-transparent text-biosafe-muted hover:text-biosafe-text'
            }`}
          >
            📋 Student Registry & Cohort Stats
          </button>
          
          <button
            onClick={() => setAdminTab('research')}
            className={`pb-2.5 text-xs md:text-sm font-bold border-b-2 cursor-pointer transition-all ${
              adminTab === 'research' 
                ? 'border-biosafe-green text-biosafe-green-dark' 
                : 'border-transparent text-biosafe-muted hover:text-biosafe-text'
            }`}
          >
            📊 Research Analytics & Export Module
          </button>
        </div>
      </div>

      {/* Tab 1: Cohort Registry */}
      {adminTab === 'registry' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white border border-biosafe-border p-5 rounded-biosafe-lg shadow-sm">
              <span className="text-[10px] font-bold text-biosafe-muted uppercase tracking-wider block">Total Enrolled Students</span>
              <p className="text-2xl font-bold text-biosafe-text mt-1">{metrics?.totalUsers || 0}</p>
            </div>

            <div className="bg-white border border-biosafe-border p-5 rounded-biosafe-lg shadow-sm">
              <span className="text-[10px] font-bold text-biosafe-muted uppercase tracking-wider block">Cohort Avg Quiz Grade</span>
              <p className="text-2xl font-bold text-biosafe-green-dark mt-1">{metrics?.averageQuizScore || 0}%</p>
            </div>

            <div className="bg-white border border-biosafe-border p-5 rounded-biosafe-lg shadow-sm">
              <span className="text-[10px] font-bold text-biosafe-muted uppercase tracking-wider block">Cohort Avg Simulator Grade</span>
              <p className="text-2xl font-bold text-biosafe-coral mt-1">{metrics?.averageSimulatorScore || 0}%</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Module breakdown */}
            <div className="bg-white border border-biosafe-border rounded-biosafe-lg p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-biosafe-muted uppercase tracking-wider border-b pb-2">Performance By Module</h3>
              
              <div className="space-y-3">
                {metrics?.moduleStats?.map((mod, i) => (
                  <div key={i} className="flex items-center justify-between text-xs py-1.5 border-b border-neutral-50 last:border-b-0">
                    <div>
                      <h4 className="font-bold text-biosafe-text">{mod.moduleTitle}</h4>
                      <span className="text-[10px] text-biosafe-muted">{mod.attemptsCount} total submissions</span>
                    </div>
                    <span className={`font-mono font-bold ${mod.averageScore >= 80 ? 'text-biosafe-green-dark' : 'text-biosafe-amber'}`}>
                      {mod.averageScore}% avg
                    </span>
                  </div>
                ))}
                {(!metrics?.moduleStats || metrics.moduleStats.length === 0) && (
                  <p className="text-center text-xs text-biosafe-muted py-4">No module submissions recorded yet.</p>
                )}
              </div>
            </div>

            {/* Analytical research feedback */}
            <div className="bg-white border border-biosafe-border rounded-biosafe-lg p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-biosafe-muted uppercase tracking-wider border-b pb-2">Cohort Error Analysis</h3>
              
              <div className="space-y-4">
                {/* Missed questions */}
                <div>
                  <span className="text-[9px] font-bold text-biosafe-red uppercase tracking-wider block mb-2">💡 Top Missed Quiz Concepts</span>
                  <div className="space-y-2">
                    {metrics?.mostMissedQuestions?.map((q, idx) => (
                      <div key={idx} className="p-2.5 rounded bg-biosafe-red-light/30 border border-red-100 text-[11px]">
                        <div className="flex justify-between font-bold text-biosafe-red mb-1">
                          <span>{q.q}</span>
                          <span>{q.rate}</span>
                        </div>
                        <p className="text-biosafe-muted leading-relaxed">{q.tip}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Common simulator errors */}
                <div>
                  <span className="text-[9px] font-bold text-biosafe-amber uppercase tracking-wider block mb-2">💡 Common Simulator Mistakes</span>
                  <div className="space-y-1.5">
                    {metrics?.mostCommonMistakes?.map((mistake, idx) => (
                      <div key={idx} className="flex justify-between items-center p-2 bg-biosafe-amber-light/30 border border-yellow-100 text-[11px] rounded text-[#633806]">
                        <span className="truncate max-w-[80%]">{mistake.text}</span>
                        <span className="font-bold shrink-0">{mistake.frequency} times</span>
                      </div>
                    ))}
                    {(!metrics?.mostCommonMistakes || metrics.mostCommonMistakes.length === 0) && (
                      <p className="text-[10px] text-biosafe-muted italic">No simulator mistakes logged yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Student activity table */}
          <div className="bg-white border border-biosafe-border rounded-biosafe-lg p-5 shadow-sm">
            <h3 className="text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-4">Enrolled Student Registry</h3>
            
            {metrics?.studentsLogs?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs md:text-sm">
                  <thead>
                    <tr className="border-b border-biosafe-border text-biosafe-muted text-[10px] uppercase font-bold tracking-wider">
                      <th className="pb-2">Student Name</th>
                      <th className="pb-2">Roll Number</th>
                      <th className="pb-2">Department</th>
                      <th className="pb-2">Semester</th>
                      <th className="pb-2">Total XP</th>
                      <th className="pb-2">Modules Done</th>
                      <th className="pb-2">Sim Scenarios</th>
                      <th className="pb-2 text-right">Last Active</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {metrics.studentsLogs.map((student, i) => (
                      <tr key={student.uid || i} className="hover:bg-neutral-50/50">
                        <td className="py-2.5 font-bold text-biosafe-text">{student.name}</td>
                        <td className="py-2.5 font-mono text-biosafe-muted">{student.rollNumber}</td>
                        <td className="py-2.5 text-biosafe-muted">{student.department}</td>
                        <td className="py-2.5 text-biosafe-muted">{student.semester}</td>
                        <td className="py-2.5 font-bold text-biosafe-green-dark">{student.xp} XP</td>
                        <td className="py-2.5 text-center font-semibold">{student.completedCount || 0} / 4</td>
                        <td className="py-2.5 text-center font-semibold">{student.scenariosCount || 0}</td>
                        <td className="py-2.5 text-right text-biosafe-muted text-[10px]">
                          {student.lastActive ? new Date(student.lastActive).toLocaleDateString() : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-biosafe-muted text-center py-4">No students enrolled yet.</p>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Research Module */}
      {adminTab === 'research' && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* Research exports and description card */}
          <div className="bg-white border border-biosafe-border rounded-biosafe-lg p-5 shadow-sm">
            <h3 className="text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-2">Pseudonymous Dataset Export Tool</h3>
            <p className="text-xs text-biosafe-muted leading-relaxed mb-4 max-w-2xl">
              Export all student learning milestones, including quiz records, pathogen classifications, and simulator sub-scores. Student names and roll numbers are completely stripped and replaced with randomized pseudonymous hashes (<code className="font-mono bg-neutral-100 px-1 py-0.5 rounded text-[10px]">researchUid</code>) to preserve student privacy for research papers.
            </p>
            
            <div className="flex gap-3">
              <button
                onClick={handleExportCSV}
                disabled={exporting || researchData.length === 0}
                className="px-4 py-2 bg-biosafe-green-dark text-white font-bold text-xs rounded-biosafe-sm hover:opacity-90 transition-all cursor-pointer shadow-sm disabled:opacity-40"
              >
                📥 Export Dataset (CSV)
              </button>
              
              <button
                onClick={handleExportJSON}
                disabled={exporting || researchData.length === 0}
                className="px-4 py-2 bg-white border border-biosafe-border text-biosafe-muted hover:bg-neutral-50 hover:text-biosafe-text font-bold text-xs rounded-biosafe-sm transition-all cursor-pointer disabled:opacity-40"
              >
                📥 Export Dataset (JSON)
              </button>

              <span className="text-[10px] text-biosafe-muted flex items-center font-bold">
                ({researchData.length} anonymized event logs stored)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Learning trends (Progression analysis) */}
            <div className="md:col-span-2 bg-white border border-biosafe-border rounded-biosafe-lg p-5 shadow-sm">
              <h3 className="text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-4 border-b pb-2">Learning Improvement Trends</h3>
              <p className="text-[11px] text-biosafe-muted mb-4 leading-relaxed">
                Analysis of average quiz grades sorted chronologically by attempt count, tracking how repetition boosts compliance knowledge.
              </p>
              
              {researchAnalytics?.learningTrends?.length > 0 ? (
                <div className="space-y-3">
                  {researchAnalytics.learningTrends.map((trend, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-biosafe-text">
                        <span>Quiz Attempt #{trend.attemptNumber}</span>
                        <span>{trend.averageScore}% avg ({trend.sampleSize} samples)</span>
                      </div>
                      <div className="w-full bg-neutral-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-biosafe-green h-full rounded-full transition-all duration-500" 
                          style={{ width: `${trend.averageScore}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-biosafe-muted text-center py-6">Insufficient data points to calculate progression trends.</p>
              )}
            </div>

            {/* Statistical correlation */}
            <div className="md:col-span-1 bg-white border border-biosafe-border rounded-biosafe-lg p-5 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-3 border-b pb-2">EDM Correlation Coefficient</h3>
                <p className="text-[11px] text-biosafe-muted leading-relaxed mb-4">
                  Pearson Correlation Coefficient ($r$) mapping the relationship between training modules completed and simulator scores.
                </p>

                <div className="text-center py-4 bg-neutral-50 rounded-lg border border-neutral-100">
                  <span className="text-[10px] font-bold text-biosafe-muted uppercase tracking-wider">Pearson $r$</span>
                  <div className="text-3xl font-bold font-mono text-biosafe-green-dark mt-1">
                    {researchAnalytics?.correlation?.coefficient !== undefined ? researchAnalytics.correlation.coefficient : '—'}
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#0C447C] bg-biosafe-blue-light/50 border border-blue-100 p-3 rounded-lg leading-relaxed mt-4">
                ℹ️ <span className="font-bold">Interpretation</span>: {researchAnalytics?.correlation?.interpretation || 'Awaiting additional student entries to compute correlation.'}
              </p>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Score distribution */}
            <div className="bg-white border border-biosafe-border rounded-biosafe-lg p-5 shadow-sm">
              <h3 className="text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-4 border-b pb-2">Simulator Score Distribution</h3>
              
              <div className="space-y-3">
                {researchAnalytics?.scoreDistribution?.map((dist, i) => (
                  <div key={i} className="flex justify-between items-center text-xs py-1.5 border-b border-neutral-50 last:border-b-0">
                    <span className="font-medium text-biosafe-text">{dist.label}</span>
                    <span className="font-bold text-biosafe-green-dark bg-biosafe-green-light px-2.5 py-0.5 rounded-full">
                      {dist.count} submissions
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* EDM Data schema structure explanation */}
            <div className="bg-neutral-50 border border-biosafe-border rounded-biosafe-lg p-5 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-2 border-b pb-2">Research Publication Data Schema</h3>
                <p className="text-xs text-biosafe-muted leading-relaxed">
                  The generated dataset is fully compliant with Educational Data Mining (EDM) standards. The CSV exports expose student features suitable for clustering algorithms (e.g., K-Means) and classification models (e.g., Random Forest) to predict compliance grades or identify safety misconceptions based on:
                </p>
                <ul className="list-disc list-inside text-[11px] text-biosafe-muted leading-relaxed mt-2.5 space-y-1 pl-1">
                  <li><span className="font-bold text-biosafe-text">Pseudonymous identifier</span> (<code className="font-mono bg-white px-1 py-0.2 rounded border text-[10px]">researchUid</code>)</li>
                  <li><span className="font-bold text-biosafe-text">Demographics</span> (Department, Semester level)</li>
                  <li><span className="font-bold text-biosafe-text">Milestone progress</span> (Completeness, Accuracy, Risk scores)</li>
                  <li><span className="font-bold text-biosafe-text">Pathogen categorizations</span> (Classified BSL levels)</li>
                </ul>
              </div>
              
              <p className="text-[10px] text-biosafe-muted italic border-t border-neutral-200/60 pt-3 mt-4">
                🔬 Stored under Firestore collection path: <code className="font-mono bg-white px-1 py-0.5 rounded border text-[9px]">/researchLogs</code>
              </p>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default AdminPage;
