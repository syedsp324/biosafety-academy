import React, { useState, useEffect, useRef } from 'react';
import { clsx } from 'clsx';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import Card from '../design-system/components/Card';
import Badge from '../design-system/components/Badge';
import Button from '../design-system/components/Button';
import Progress from '../design-system/components/Progress';
import Tooltip from '../design-system/components/Tooltip';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import {
  FileQuestion,
  HelpCircle,
  Clock,
  CheckCircle2,
  Lock,
  RotateCcw,
  Play,
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import { toast } from 'sonner';

const modulesList = [
  { id: 'module-0', title: 'PPE Usage', bsl: 1, icon: '🛡️', desc: 'Standard laboratory coats, gloves, goggles, and respirators.' },
  { id: 'module-1', title: 'Waste Management', bsl: 2, icon: '🗑️', desc: 'Sharps segregation, biohazard bagging, and autoclave validation.', prerequisite: 'module-0' },
  { id: 'module-2', title: 'Containment Levels', bsl: 3, icon: '🔒', desc: 'Negative pressure layout, BSC certifications, and airflow directions.', prerequisite: 'module-1' },
  { id: 'module-3', title: 'Emergency Response', bsl: 4, icon: '🚨', desc: 'Spill cleanup, needlestick exposure first-aid, and notification chains.', prerequisite: 'module-2' }
];

const QuizPage = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [activeModule, setActiveModule] = useState(null);
  const [sessionActive, setSessionActive] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionCount, setQuestionCount] = useState(0);
  const [sessionSeenIds, setSessionSeenIds] = useState([]);
  const [sessionScores, setSessionScores] = useState([]); // 100 or 0
  const [correctAnswersCount, setCorrectAnswersCount] = useState(0);
  
  // Timer state
  const [timeLeft, setTimeLeft] = useState(30);
  const timerRef = useRef(null);

  // Answering state
  const [selectedOption, setSelectedOption] = useState(-1);
  const [isAnswered, setIsAnswered] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [finalResult, setFinalResult] = useState(null);
  const [hintShown, setHintShown] = useState(false);
  const [answersReview, setAnswersReview] = useState([]);

  // Fetch adaptive question
  const fetchNextQuestion = async (mId, scores, seen) => {
    try {
      const q = await api.post('/api/quiz/adaptive', {
        moduleId: mId,
        recentScores: scores,
        seenIds: seen
      });
      setCurrentQuestion(q);
      setSelectedOption(-1);
      setIsAnswered(false);
      setHintShown(false);
      setTimeLeft(q.time_limit_seconds || 30);
      setQuestionCount(prev => prev + 1);
      
      // Start question timer
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleTimeout(q);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (error) {
      toast.error('Failed to load adaptive question: ' + error.message);
    }
  };

  const handleTimeout = (q) => {
    setIsAnswered(true);
    setSelectedOption(-2); // -2 represents timeout
    setSessionScores(prev => [...prev, 0]);
    setAnswersReview(prev => [...prev, {
      question: q.question,
      chosen: 'Timed Out',
      correct: q.options[q.correct_index],
      explanation: q.explanation,
      isCorrect: false,
      protocol: q.protocol_ref
    }]);
    toast.error('Time limit exceeded!');
  };

  const handleStartQuiz = (mod) => {
    // Check prerequisite
    if (mod.prerequisite && !user.completedModules?.includes(mod.prerequisite)) {
      toast.error(`Locked! You must complete the '${modulesList.find(m => m.id === mod.prerequisite).title}' module first.`);
      return;
    }
    setActiveModule(mod);
    setSessionActive(true);
    setQuizFinished(false);
    setQuestionCount(0);
    setSessionSeenIds([]);
    setSessionScores([]);
    setCorrectAnswersCount(0);
    setAnswersReview([]);
    fetchNextQuestion(mod.id, [], []);
  };

  const handleSelectOption = (idx) => {
    if (isAnswered) return;
    setSelectedOption(idx);
  };

  const handleConfirmAnswer = () => {
    if (selectedOption === -1 || isAnswered) return;
    if (timerRef.current) clearInterval(timerRef.current);

    setIsAnswered(true);
    const isCorrect = selectedOption === currentQuestion.correct_index;
    
    if (isCorrect) {
      setCorrectAnswersCount(prev => prev + 1);
      setSessionScores(prev => [...prev, 100]);
      toast.success('Correct answer!');
    } else {
      setSessionScores(prev => [...prev, 0]);
      toast.error('Incorrect answer.');
    }

    setSessionSeenIds(prev => [...prev, currentQuestion.id]);
    setAnswersReview(prev => [...prev, {
      question: currentQuestion.question,
      chosen: currentQuestion.options[selectedOption],
      correct: currentQuestion.options[currentQuestion.correct_index],
      explanation: currentQuestion.explanation,
      isCorrect,
      protocol: currentQuestion.protocol_ref
    }]);
  };

  const handleNext = () => {
    if (questionCount >= 5) {
      handleSubmitQuiz();
    } else {
      fetchNextQuestion(activeModule.id, sessionScores, sessionSeenIds);
    }
  };

  const handleSubmitQuiz = async () => {
    setSubmitting(true);
    const scorePct = Math.round((correctAnswersCount / 5) * 100);
    
    try {
      const res = await api.post('/api/quiz/attempts', {
        moduleTitle: activeModule.title,
        moduleId: activeModule.id,
        score: scorePct,
        correctAnswersCount,
        totalQuestionsCount: 5
      });
      
      setFinalResult(res);
      setQuizFinished(true);
      setSessionActive(false);
      await refreshUser();
      
      if (res.isPassing) {
        toast.success(`Module passed with ${scorePct}%! Confetti unlocked.`);
      } else {
        toast.error(`Score ${scorePct}% is below the 80% passing threshold.`);
      }
    } catch (error) {
      toast.error('Failed to submit results: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleShowHint = () => {
    // Deduct 5 XP (simulate client deduction, backend is updated on next action or we just let it go for simplicity)
    setHintShown(true);
    toast.info('Hint unlocked (-5 XP cost simulated)');
  };

  // Pie chart helper
  const getPieData = () => {
    return [
      { name: 'Correct', value: correctAnswersCount, color: 'var(--color-teal)' },
      { name: 'Incorrect', value: 5 - correctAnswersCount, color: 'var(--color-red)' }
    ];
  };

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-display font-bold text-[var(--color-text-primary)]">Knowledge Assessment</h1>
        <p className="text-sm text-[var(--color-text-secondary)] font-medium">
          ML-adaptive question selection aligned with WHO Laboratory Biosafety protocols.
        </p>
      </div>

      {!sessionActive && !quizFinished && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {modulesList.map((mod) => {
            const isCompleted = user.completedModules?.includes(mod.id);
            const isLocked = mod.prerequisite && !user.completedModules?.includes(mod.prerequisite);

            return (
              <Card
                key={mod.id}
                variant={isLocked ? 'ghost' : isCompleted ? 'success' : 'default'}
                className={clsx(
                  "flex flex-col gap-4 border transition-all duration-300 relative overflow-hidden",
                  isLocked ? "opacity-50 border-[var(--color-border)]" : "hover:border-[var(--color-teal)]"
                )}
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{mod.icon}</span>
                    <div>
                      <h3 className="text-sm font-display font-bold text-[var(--color-text-primary)]">{mod.title}</h3>
                      <Badge variant={`bsl${mod.bsl}`} size="sm">BSL-{mod.bsl} compliance</Badge>
                    </div>
                  </div>
                  {isCompleted && <Badge variant="teal" size="sm">✓ Complete</Badge>}
                  {isLocked && (
                    <Tooltip content={`Unlock prerequisite: ${modulesList.find(m => m.id === mod.prerequisite).title}`}>
                      <Badge variant="ghost" size="sm" className="text-[var(--color-red)] border-[var(--color-red)]/30">
                        <Lock size={10} className="mr-1 inline" /> Locked
                      </Badge>
                    </Tooltip>
                  )}
                </div>

                <p className="text-xs text-[var(--color-text-secondary)] font-mono leading-relaxed">{mod.desc}</p>

                <Button
                  variant={isCompleted ? 'outline' : 'primary'}
                  disabled={isLocked}
                  onClick={() => handleStartQuiz(mod)}
                  className="mt-auto font-mono text-xs w-full justify-center"
                >
                  {isCompleted ? 'Retake Assessment' : 'Start Assessment'}
                </Button>
              </Card>
            );
          })}
        </div>
      )}

      {sessionActive && currentQuestion && (
        <div className="max-w-2xl mx-auto space-y-4">
          <Card variant="elevated" className="space-y-4">
            
            {/* Header: Progress & Timer */}
            <div className="flex justify-between items-center border-b border-[var(--color-border)]/50 pb-3">
              <span className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase">
                {activeModule.title} — Question {questionCount} of 5
              </span>
              
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[var(--color-text-primary)]">
                <Clock size={14} className={clsx(timeLeft <= 10 ? 'text-[var(--color-red)] animate-pulse' : 'text-[var(--color-teal)]')} />
                <span className={clsx(timeLeft <= 10 ? 'text-[var(--color-red)] font-extrabold' : '')}>{timeLeft}s</span>
              </div>
            </div>

            {/* Question Text */}
            <h2 className="text-base font-display font-bold text-[var(--color-text-primary)] leading-snug">
              {currentQuestion.question}
            </h2>

            {/* Answer Options */}
            <div className="space-y-2 pt-2">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const revealMode = isAnswered;
                const isCorrect = idx === currentQuestion.correct_index;
                const isWrongSelection = isSelected && !isCorrect;

                return (
                  <button
                    key={idx}
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={clsx(
                      "w-full text-left p-3.5 rounded-[var(--radius-md)] border font-mono text-xs transition-all flex items-center justify-between",
                      revealMode
                        ? isCorrect
                          ? 'bg-[var(--color-teal-dim)] border-[var(--color-teal)] text-[var(--color-teal)] font-bold'
                          : isWrongSelection
                            ? 'bg-[var(--color-red-dim)] border-[var(--color-red)] text-[var(--color-red)]'
                            : 'bg-transparent border-[var(--color-border)] text-[var(--color-text-muted)]'
                        : isSelected
                          ? 'border-[var(--color-teal)] bg-[var(--color-teal-dim)] text-[var(--color-teal)]'
                          : 'border-[var(--color-border)] text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)]'
                    )}
                  >
                    <span>{opt}</span>
                    {revealMode && isCorrect && <CheckCircle2 size={14} />}
                  </button>
                );
              })}
            </div>

            {/* Post-answer Explanation */}
            {isAnswered && (
              <div className="p-3.5 bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-md)] text-xs font-mono space-y-2 mt-4">
                <div className="font-bold text-[var(--color-text-primary)]">Explanation:</div>
                <p className="text-[var(--color-text-secondary)] leading-relaxed">{currentQuestion.explanation}</p>
                {currentQuestion.protocol_ref && (
                  <div className="text-[10px] text-[var(--color-teal)] font-bold pt-1">
                    🔗 Protocol Reference: {currentQuestion.protocol_ref}
                  </div>
                )}
              </div>
            )}

            {/* Actions Row */}
            <div className="flex justify-between items-center pt-4 border-t border-[var(--color-border)]/50 mt-4">
              {!isAnswered ? (
                <>
                  <Button
                    variant="ghost"
                    onClick={handleShowHint}
                    disabled={hintShown}
                    className="text-xs font-mono font-bold"
                  >
                    💡 {hintShown ? `Hint: ${currentQuestion.explanation.slice(0, 40)}...` : 'Hint (costs 5 XP)'}
                  </Button>
                  <Button
                    variant="primary"
                    onClick={handleConfirmAnswer}
                    disabled={selectedOption === -1}
                    className="font-mono text-xs font-bold"
                  >
                    Confirm Answer
                  </Button>
                </>
              ) : (
                <Button
                  variant="primary"
                  onClick={handleNext}
                  rightIcon={<ArrowRight size={14} />}
                  className="font-mono text-xs font-bold ml-auto"
                >
                  {questionCount >= 5 ? 'Finish Quiz' : 'Next Question'}
                </Button>
              )}
            </div>

          </Card>
        </div>
      )}

      {quizFinished && finalResult && (
        <Card variant="elevated" className="max-w-md mx-auto text-center p-8 space-y-6">
          <div className="text-5xl">{finalResult.isPassing ? '🏆' : '📖'}</div>
          
          <h2 className="text-xl font-display font-bold text-[var(--color-text-primary)] leading-tight">
            {finalResult.isPassing ? 'Assessment Passed' : 'Review Required'}
          </h2>

          {/* Recharts Pie Chart Donut */}
          <div className="h-32 w-full flex justify-center relative items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={getPieData()}
                  cx="50%"
                  cy="50%"
                  innerRadius={35}
                  outerRadius={50}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {getPieData().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute text-xl font-display font-extrabold text-[var(--color-text-primary)]">
              {correctAnswersCount * 20}%
            </div>
          </div>

          <p className="text-xs text-[var(--color-text-secondary)] font-mono leading-relaxed">
            You got <span className="font-bold text-[var(--color-text-primary)]">{correctAnswersCount} out of 5</span> questions correct, earning <span className="font-bold text-[var(--color-teal)]">+{finalResult.xpEarned} XP</span>.
            {finalResult.isPassing 
              ? ' Excellent compliance! This module progress is verified.'
              : ' Passing score is 80% (4/5). Review the incorrect answers and try again.'}
          </p>

          <div className="flex gap-3 justify-center pt-2">
            <Button
              variant="secondary"
              onClick={() => { setQuizFinished(false); handleStartQuiz(activeModule); }}
              className="text-xs font-mono font-bold"
            >
              <RotateCcw size={12} className="mr-1.5" /> Retake
            </Button>
            <Button
              variant="primary"
              onClick={() => navigate('/dashboard')}
              className="text-xs font-mono font-bold"
            >
              Go to Dashboard
            </Button>
          </div>
        </Card>
      )}

    </div>
  );
};

export default QuizPage;
