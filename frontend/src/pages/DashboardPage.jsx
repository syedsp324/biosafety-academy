import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { Link } from 'react-router-dom';
import ProgressCard from '../components/ProgressCard';
import Leaderboard from '../components/Leaderboard';

const DashboardPage = () => {
  const { user } = useAuth();
  const [standings, setStandings] = useState([]);
  const [quizAttempts, setQuizAttempts] = useState([]);
  const [simAttempts, setSimAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [leaderboardData, quizData, simData] = await Promise.all([
          api.get('/api/users/leaderboard'),
          api.get('/api/quiz/attempts'),
          api.get('/api/simulator/attempts')
        ]);
        setStandings(leaderboardData);
        setQuizAttempts(quizData);
        setSimAttempts(simData);
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <div className="flex gap-1.5 items-center justify-center text-biosafe-muted text-xs font-semibold">
          <div className="w-2 h-2 bg-biosafe-green rounded-full animate-ping"></div>
          Loading statistics...
        </div>
      </div>
    );
  }

  // Calculate average quiz score
  const quizCount = quizAttempts.length;
  let avgQuizScore = 0;
  if (quizCount > 0) {
    const total = quizAttempts.reduce((sum, item) => sum + (item.score || 0), 0);
    avgQuizScore = Math.round(total / quizCount);
  }

  const scenariosCompleted = simAttempts.length;

  // Streak details - highlight today as sunday for styling
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const userStreak = user.streak || 1;

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header welcome info */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-biosafe-text leading-tight">Welcome back, {user.name} 👋</h1>
        <p className="text-xs md:text-sm text-biosafe-muted mt-0.5">Your biosafety compliance dashboard details.</p>
      </div>

      {/* Progress metrics hero card */}
      <ProgressCard 
        user={user} 
        quizAttemptsCount={quizCount} 
        avgQuizScore={avgQuizScore}
        scenariosCompleted={scenariosCompleted}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Weekly streak card */}
        <div className="bg-white border border-biosafe-border rounded-biosafe-lg p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-3">Weekly Streak</h3>
            
            {/* Calendar grid */}
            <div className="flex gap-1.5 justify-start mb-3">
              {days.map((d, i) => {
                // Design mock: highlight completed days up to current day
                const isCurrent = i === 6; // Sunday is current day in original code
                const isCompleted = i < 6 || userStreak > 1;
                
                let dayClass = 'bg-biosafe-bg text-biosafe-muted border border-biosafe-border';
                if (isCurrent) {
                  dayClass = 'bg-biosafe-amber-light text-biosafe-amber border border-yellow-300 font-bold scale-105';
                } else if (isCompleted) {
                  dayClass = 'bg-biosafe-green text-white font-bold border-transparent';
                }

                return (
                  <div
                    key={i}
                    className={`w-7 h-7 rounded-md flex items-center justify-center text-[10px] ${dayClass}`}
                  >
                    {d}
                  </div>
                );
              })}
            </div>
          </div>
          <p className="text-xs text-biosafe-muted leading-relaxed">
            🔥 <span className="font-bold text-biosafe-text">{userStreak} days active</span> — keep up your study routine to protect streaks!
          </p>
        </div>

        {/* Leaderboard component */}
        <div className="md:col-span-2">
          <Leaderboard standings={standings} currentUser={user} />
        </div>

      </div>

      {/* Quick Action links */}
      <div>
        <h3 className="text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-3">
          Quick Actions
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <Link 
            to="/simulator"
            className="p-4 bg-white border border-biosafe-border border-l-4 border-l-biosafe-red rounded-biosafe-lg hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200"
          >
            <span className="text-xl block mb-2">🧠</span>
            <h4 className="text-xs md:text-sm font-bold text-biosafe-text mb-1">AI Emergency Sim</h4>
            <p className="text-[10px] leading-relaxed text-biosafe-muted">Get evaluated by the AI Biosafety Officer.</p>
          </Link>

          <Link 
            to="/quiz"
            className="p-4 bg-white border border-biosafe-border border-l-4 border-l-biosafe-blue rounded-biosafe-lg hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200"
          >
            <span className="text-xl block mb-2">📝</span>
            <h4 className="text-xs md:text-sm font-bold text-biosafe-text mb-1">Take a Quiz</h4>
            <p className="text-[10px] leading-relaxed text-biosafe-muted">Test your biosafety standard procedures.</p>
          </Link>

          <Link 
            to="/classifier"
            className="p-4 bg-white border border-biosafe-border border-l-4 border-l-biosafe-green rounded-biosafe-lg hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200"
          >
            <span className="text-xl block mb-2">🧬</span>
            <h4 className="text-xs md:text-sm font-bold text-biosafe-text mb-1">Pathogen Classifier</h4>
            <p className="text-[10px] leading-relaxed text-biosafe-muted">Evaluate containment BSL requirements.</p>
          </Link>

          <Link 
            to="/certificate"
            className="p-4 bg-white border border-biosafe-border border-l-4 border-l-biosafe-amber rounded-biosafe-lg hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200"
          >
            <span className="text-xl block mb-2">🏅</span>
            <h4 className="text-xs md:text-sm font-bold text-biosafe-text mb-1">Get Certificate</h4>
            <p className="text-[10px] leading-relaxed text-biosafe-muted">Download and print your certification.</p>
          </Link>
        </div>
      </div>

    </div>
  );
};

export default DashboardPage;
