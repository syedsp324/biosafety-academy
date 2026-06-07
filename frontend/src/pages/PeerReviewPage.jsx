import React, { useState } from 'react';
import { useUser } from '../hooks/useQueries';
import Card from '../design-system/components/Card';
import Badge from '../design-system/components/Badge';
import Button from '../design-system/components/Button';
import { 
  Users, 
  CheckCircle, 
  AlertTriangle, 
  MessageSquare, 
  Award, 
  Sparkles,
  ChevronRight,
  Shield
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../utils/api';

const MOCK_QUEUE = [
  {
    id: 'peer-sub-101',
    studentName: 'Alex Mercer',
    department: 'Virology Dept',
    semester: 'Semester 3',
    scenarioTitle: 'Culture spill \u2014 BSL-2',
    scenarioText: 'You are working alone in a BSL-2 lab when you accidentally knock over a 500 ml flask containing E. coli K12 culture. The flask shatters on the bench, liquid is spreading toward the edge, and you are wearing a lab coat and gloves but no face shield. Describe exactly what you would do, step by step.',
    peerResponse: 'I will quickly grab some paper towels and throw them over the liquid to stop it from falling on the floor. Then I will pour normal bleach from the shelf directly on the towels. I will clean up the broken glass using my gloved hands so that nobody gets cut, then package everything up and throw it into the trash can at the corner of the lab. Afterwards, I will wash my hands and get back to work.'
  },
  {
    id: 'peer-sub-102',
    studentName: 'Sarah Connor',
    department: 'Molecular Biology',
    semester: 'Semester 2',
    scenarioTitle: 'Needlestick injury \u2014 BSL-2',
    scenarioText: 'A colleague has just received a needlestick injury while recapping a syringe used on blood samples from a patient with unknown serology status. They are bleeding from their finger and appear panicked. You are the nearest person. What is the correct immediate response and what follow-up steps must occur?',
    peerResponse: 'First, I will tell them to stay calm. I will lead them to the handwashing sink and tell them to put their finger under cold running water. I will wash it with soap for 15 minutes, and encourage light bleeding so any viruses get flushed out rather than staying in the tissue. I will tell them not to put bleach on it. While they wash, I will call our BSO and supervisor. Within 1-2 hours we must go to Occupational Health for PEP evaluation and document the source specimen.'
  },
  {
    id: 'peer-sub-103',
    studentName: 'David Bowman',
    department: 'Bioengineering',
    semester: 'Semester 4',
    scenarioTitle: 'Centrifuge Aerosol Release \u2014 BSL-3',
    scenarioText: 'While operating a high-speed centrifuge containing Mycobacterium tuberculosis samples in a BSL-3 lab, you hear a cracking sound. You suspect a tube may have broken inside, potentially releasing aerosols. You are wearing full BSL-3 PPE including a respirator. What are your actions?',
    peerResponse: 'I will immediately press the stop button on the centrifuge if it is running, but I will not open the lid! Because tuberculosis is transmitted via aerosols, opening the centrifuge would contaminate the whole room. I will hold my breath and exit the room immediately, shutting the door. I will post a warning sign saying "DO NOT ENTER - POTENTIAL SPILL" and lock the door. I will notify the BSO. We will wait 30 minutes for the negative pressure HVAC to cycle the air before re-entering.'
  }
];

export const PeerReviewPage = () => {
  const { data: profile, refetch: refetchProfile } = useUser();
  const [queue, setQueue] = useState(MOCK_QUEUE);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  
  // Grading metrics
  const [complianceScore, setComplianceScore] = useState(70);
  const [depthScore, setDepthScore] = useState(70);
  const [communicationScore, setCommunicationScore] = useState(70);
  const [writtenFeedback, setWrittenFeedback] = useState('');
  
  const [reviewsCompleted, setReviewsCompleted] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const handleSelectSubmission = (sub) => {
    setSelectedSubmission(sub);
    // Reset values
    setComplianceScore(70);
    setDepthScore(70);
    setCommunicationScore(70);
    setWrittenFeedback('');
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!selectedSubmission) return;

    if (writtenFeedback.trim().length < 20) {
      toast.warning('Critique is too short', {
        description: 'Please write at least 20 characters of constructive feedback for the student.'
      });
      return;
    }

    setSubmitting(true);
    try {
      // Award +25 XP to the reviewer using our new endpoint
      await api.post('/api/users/add-xp', {
        amount: 25,
        reason: `Completed peer compliance review for ${selectedSubmission.studentName}`
      });

      toast.success('🎉 Peer Review Submitted!', {
        description: 'You earned +25 XP for contributing to lab compliance safety.'
      });

      // Remove from queue
      setQueue(prev => prev.filter(item => item.id !== selectedSubmission.id));
      setSelectedSubmission(null);
      setReviewsCompleted(prev => prev + 1);
      refetchProfile(); // Refresh XP in the layout
    } catch (err) {
      console.error('Peer review submission error:', err);
      toast.error('Failed to submit peer review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn font-space">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-[var(--color-text-primary)] leading-tight flex items-center gap-2">
            <Users className="text-[var(--color-teal)] h-6 w-6" />
            Double-Blind Peer Review Queue
          </h1>
          <p className="text-xs md:text-sm text-[var(--color-text-secondary)] mt-0.5">
            Audit emergency responses written by other students and earn XP rewards for safety oversight.
          </p>
        </div>

        <div className="bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-md)] px-4 py-2 flex items-center gap-3">
          <Award className="text-[var(--color-teal)] h-5 w-5 animate-pulse" />
          <div>
            <span className="text-[10px] text-[var(--color-text-secondary)] uppercase block font-bold font-mono">Reviews Completed</span>
            <span className="text-sm font-bold text-[var(--color-text-primary)]">{reviewsCompleted} submissions</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Submissions Queue */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-xs font-bold font-mono text-[var(--color-teal)] uppercase tracking-wider">
            Review Queue ({queue.length})
          </h3>

          <div className="space-y-3">
            {queue.map((sub) => {
              const isSelected = selectedSubmission?.id === sub.id;
              return (
                <Card 
                  key={sub.id}
                  variant={isSelected ? 'elevated' : 'default'}
                  onClick={() => handleSelectSubmission(sub)}
                  className={`cursor-pointer hover:border-[var(--color-teal)]/50 transition-all duration-200 p-4 ${
                    isSelected ? 'border-[var(--color-teal)] bg-[var(--color-bg-elevated)]/60' : ''
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <Badge variant="neutral">Anon Student</Badge>
                      <span className="text-[10px] text-[var(--color-text-secondary)] font-mono">{sub.id}</span>
                    </div>
                    
                    <h4 className="text-xs font-bold text-[var(--color-text-primary)] font-mono">{sub.scenarioTitle}</h4>
                    <p className="text-[11px] text-[var(--color-text-secondary)] truncate">
                      {sub.peerResponse}
                    </p>

                    <div className="flex justify-between items-center pt-2 text-[10px] text-[var(--color-text-secondary)]">
                      <span>{sub.department}</span>
                      <span className="flex items-center text-[var(--color-teal)] font-bold">
                        Review <ChevronRight className="h-3 w-3 ml-0.5" />
                      </span>
                    </div>
                  </div>
                </Card>
              );
            })}

            {queue.length === 0 && (
              <Card variant="default" className="text-center py-12">
                <CheckCircle className="mx-auto h-12 w-12 text-[var(--color-teal)] opacity-60 mb-2" />
                <h4 className="text-xs font-bold text-[var(--color-text-primary)] font-mono">Queue Cleared!</h4>
                <p className="text-[11px] text-[var(--color-text-secondary)] mt-1">
                  You have reviewed all available student submissions. Check back later!
                </p>
              </Card>
            )}
          </div>
        </div>

        {/* Right Columns: Active Review Panel */}
        <div className="lg:col-span-2">
          {selectedSubmission ? (
            <Card variant="default" className="space-y-6">
              
              {/* Submission header */}
              <div className="border-b border-[var(--color-border)] pb-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-mono text-[var(--color-text-secondary)]">
                    Auditing Submission ID: <code className="bg-[var(--color-bg-elevated)] px-1 py-0.5 rounded text-[var(--color-teal)]">{selectedSubmission.id}</code>
                  </span>
                  <Badge variant="neutral">{selectedSubmission.semester} ({selectedSubmission.department})</Badge>
                </div>
                <h3 className="text-base font-bold text-[var(--color-text-primary)]">
                  Scenario: {selectedSubmission.scenarioTitle}
                </h3>
                <div className="text-xs bg-[var(--color-bg-elevated)] p-3 rounded-[var(--radius-md)] text-[var(--color-text-secondary)] leading-relaxed italic border border-[var(--color-border)]">
                  "{selectedSubmission.scenarioText}"
                </div>
              </div>

              {/* Student Response */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold font-mono text-[var(--color-teal)] uppercase tracking-wider flex items-center gap-1.5">
                  <MessageSquare className="h-4 w-4" /> Student Emergency Answer
                </h4>
                <div className="p-4 bg-[var(--color-bg-elevated)] border border-[var(--color-border-strong)] rounded-[var(--radius-lg)] text-xs text-[var(--color-text-primary)] leading-relaxed font-space select-text">
                  {selectedSubmission.peerResponse}
                </div>
              </div>

              {/* Grading Form */}
              <form onSubmit={handleSubmitReview} className="space-y-5 border-t border-[var(--color-border)] pt-5">
                <h4 className="text-xs font-bold font-mono text-[var(--color-teal)] uppercase tracking-wider flex items-center gap-1.5">
                  <Shield className="h-4 w-4" /> Compliance Audit Matrix
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Metric 1 */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-[var(--color-text-primary)]">
                      <span>Biosafety Compliance</span>
                      <span className="font-mono text-[var(--color-teal)]">{complianceScore}/100</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={complianceScore}
                      onChange={(e) => setComplianceScore(Number(e.target.value))}
                      className="w-full accent-[var(--color-teal)] cursor-pointer h-1.5 bg-[var(--color-bg-elevated)] rounded-full"
                    />
                    <span className="text-[9px] text-[var(--color-text-secondary)] leading-tight block">
                      Does the answer follow CDC/WHO BSL protocol safety standards?
                    </span>
                  </div>

                  {/* Metric 2 */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-[var(--color-text-primary)]">
                      <span>Protocol Depth</span>
                      <span className="font-mono text-[var(--color-teal)]">{depthScore}/100</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={depthScore}
                      onChange={(e) => setDepthScore(Number(e.target.value))}
                      className="w-full accent-[var(--color-teal)] cursor-pointer h-1.5 bg-[var(--color-bg-elevated)] rounded-full"
                    />
                    <span className="text-[9px] text-[var(--color-text-secondary)] leading-tight block">
                      Did they list all materials, contacts, timings, and critical details?
                    </span>
                  </div>

                  {/* Metric 3 */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-[var(--color-text-primary)]">
                      <span>SOP Communication</span>
                      <span className="font-mono text-[var(--color-teal)]">{communicationScore}/100</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={communicationScore}
                      onChange={(e) => setCommunicationScore(Number(e.target.value))}
                      className="w-full accent-[var(--color-teal)] cursor-pointer h-1.5 bg-[var(--color-bg-elevated)] rounded-full"
                    />
                    <span className="text-[9px] text-[var(--color-text-secondary)] leading-tight block">
                      Is the sequence described clearly using clean clinical language?
                    </span>
                  </div>
                </div>

                {/* Feedback Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[var(--color-text-primary)] flex justify-between">
                    <span>Constructive Peer Critique (Publicly Anonymized)</span>
                    <span className="text-[10px] font-mono text-[var(--color-text-secondary)]">min. 20 chars</span>
                  </label>
                  <textarea
                    rows="4"
                    placeholder="Provide detailed feedback. Highlight correct actions and correct any biosafety errors (e.g. throwing BSL-2 biohazard waste in common trash)..."
                    value={writtenFeedback}
                    onChange={(e) => setWrittenFeedback(e.target.value)}
                    className="w-full bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-[var(--radius-lg)] p-3 text-xs leading-relaxed focus:outline-none focus:border-[var(--color-teal)] text-[var(--color-text-primary)]"
                  ></textarea>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <Button 
                    type="submit" 
                    variant="primary" 
                    disabled={submitting}
                    className="gap-1.5 font-bold shadow-lg"
                  >
                    <Sparkles className="h-4 w-4" /> Submit Review (+25 XP)
                  </Button>
                </div>

              </form>
            </Card>
          ) : (
            <Card variant="default" className="flex flex-col items-center justify-center text-center py-24 border-dashed border-2 border-[var(--color-border)]">
              <Users className="h-16 w-16 text-[var(--color-text-secondary)] opacity-30 mb-4 animate-pulse" />
              <h3 className="text-sm font-bold text-[var(--color-text-primary)] font-mono">Select a Submission to Review</h3>
              <p className="text-xs text-[var(--color-text-secondary)] max-w-sm mt-1 leading-relaxed">
                Click on any student answer in the left column queue to begin audit. You will earn +25 XP upon completing each safety compliance review.
              </p>
            </Card>
          )}
        </div>

      </div>
    </div>
  );
};

export default PeerReviewPage;
