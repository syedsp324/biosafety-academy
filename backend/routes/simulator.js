import express from 'express';
import { db } from '../config/firebase.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const scenarios = [
  {
    title: 'Culture spill',
    bsl: 'BSL-2',
    text: 'You are working alone in a BSL-2 lab when you accidentally knock over a 500 ml flask containing E. coli K12 culture. The flask shatters on the bench, liquid is spreading toward the edge, and you are wearing a lab coat and gloves but no face shield. Describe exactly what you would do, step by step.'
  },
  {
    title: 'Needlestick injury',
    bsl: 'BSL-2',
    text: 'A colleague has just received a needlestick injury while recapping a syringe used on blood samples from a patient with unknown serology status. They are bleeding from their finger and appear panicked. You are the nearest person. What is the correct immediate response and what follow-up steps must occur?'
  },
  {
    title: 'Aerosol release',
    bsl: 'BSL-3',
    text: 'While operating a high-speed centrifuge containing Mycobacterium tuberculosis samples in a BSL-3 lab, you hear a cracking sound and notice a change in the centrifuge\'s sound. You suspect a tube may have broken inside, potentially releasing aerosols. You are wearing full BSL-3 PPE including a respirator. What are your immediate and subsequent actions?'
  },
  {
    title: 'Lab fire',
    bsl: 'BSL-2',
    text: 'A small fire has broken out from an overheated heating block near open culture flasks containing Salmonella samples. The fire is small but growing. You are in full lab PPE. There are two other researchers in the lab. The fire alarm has not yet triggered. What do you do?'
  }
];

// Helper for Mock Keyword-Based Evaluation
function generateMockEvaluation(scenarioTitle, userResponse) {
  const respLower = userResponse.toLowerCase();
  
  let completeness = 50;
  let accuracy = 50;
  let riskMitigation = 50;
  let communication = 50;

  const correct = [];
  const missed = [];
  let keyRule = '';
  let overall = '';

  // 1. Keyword analysis based on Scenario
  if (scenarioTitle === 'Culture spill') {
    // Check key actions
    const hasAlerted = respLower.includes('alert') || respLower.includes('warn') || respLower.includes('tell') || respLower.includes('people') || respLower.includes('personnel');
    const hasPPE = respLower.includes('ppe') || respLower.includes('shield') || respLower.includes('goggle') || respLower.includes('glove') || respLower.includes('coat');
    const hasCovered = respLower.includes('cover') || respLower.includes('towel') || respLower.includes('wipe') || respLower.includes('absorb');
    const hasDisinfected = respLower.includes('bleach') || respLower.includes('disinfect') || respLower.includes('chemical') || respLower.includes('soak');
    const hasWaitTime = respLower.includes('wait') || respLower.includes('minute') || respLower.includes('time') || respLower.includes('20') || respLower.includes('15');
    const hasReported = respLower.includes('report') || respLower.includes('log') || respLower.includes('officer') || respLower.includes('incident');

    if (hasAlerted) {
      communication += 25;
      correct.push('Alerted nearby lab personnel of the biohazardous spill.');
    } else {
      missed.push('Failed to immediately notify nearby personnel to avoid accidental entry.');
    }

    if (hasPPE) {
      riskMitigation += 25;
      correct.push('Ensured appropriate personal protective equipment (face shield/goggles) before cleaning.');
    } else {
      missed.push('Approached the liquid spill without checking eye and face splash protection.');
    }

    if (hasCovered && hasDisinfected) {
      accuracy += 20;
      completeness += 20;
      correct.push('Covered the spill with absorbent paper towels soaked in disinfectant to prevent aerosols.');
    } else {
      missed.push('Must cover liquid spills with towels first to contain spreading, then apply disinfectant.');
    }

    if (hasWaitTime) {
      accuracy += 20;
      correct.push('Allowed sufficient disinfectant contact time (15–20 minutes) before cleanup.');
    } else {
      missed.push('Did not specify leaving disinfectant for at least 15-20 minutes to achieve full sterilization.');
    }

    if (hasReported) {
      communication += 15;
      completeness += 15;
      correct.push('Reported the incident to the Biosafety Officer (BSO).');
    } else {
      missed.push('Remember to file a formal incident report with the designated BSO.');
    }

    keyRule = 'Never pour liquid disinfectants directly onto dry spills; cover with absorbent towels first to suppress aerosol generation.';
    overall = 'A good effort showing general biosafety knowledge. Ensure you emphasize the proper sequence: contain first with towels, decontaminate next, and document the incident.';

  } else if (scenarioTitle === 'Needlestick injury') {
    const hasWashed = respLower.includes('wash') || respLower.includes('water') || respLower.includes('soap') || respLower.includes('flush');
    const hasBleed = respLower.includes('squeeze') || respLower.includes('bleed') || respLower.includes('wound') || respLower.includes('flow');
    const hasReported = respLower.includes('report') || respLower.includes('officer') || respLower.includes('bso') || respLower.includes('supervisor');
    const hasMedical = respLower.includes('medical') || respLower.includes('health') || respLower.includes('clinic') || respLower.includes('prophylaxis') || respLower.includes('pep');

    if (hasWashed) {
      accuracy += 25;
      riskMitigation += 20;
      correct.push('Washed the needlestick wound immediately under running water with soap.');
    } else {
      missed.push('Did not prioritize immediate washing of the exposure site under cold running water.');
    }

    if (hasBleed) {
      accuracy += 15;
      correct.push('Allowed the wound to bleed freely during washing to flush out contaminants.');
    }

    if (hasReported) {
      communication += 25;
      completeness += 20;
      correct.push('Notified the biosafety supervisor/occupational health team immediately.');
    } else {
      missed.push('Failed to mention reporting the needle exposure to the laboratory supervisor.');
    }

    if (hasMedical) {
      completeness += 20;
      riskMitigation += 25;
      correct.push('Sought immediate clinical evaluation for Post-Exposure Prophylaxis (PEP).');
    } else {
      missed.push('Did not address clinical assessment or blood sampling timeline parameters.');
    }

    keyRule = 'Immediate localized first aid (washing) and rapid clinical follow-up for PEP must occur within hours of an exposure.';
    overall = 'You demonstrated understanding of the primary safety precautions. Remember to treat all sharps exposures as medical emergencies requiring immediate clinical supervision.';

  } else if (scenarioTitle === 'Centrifuge release' || scenarioTitle === 'Aerosol release') {
    const hasWait = respLower.includes('wait') || respLower.includes('30') || respLower.includes('settle') || respLower.includes('minute') || respLower.includes('hour');
    const hasEvac = respLower.includes('evacuate') || respLower.includes('leave') || respLower.includes('exit') || respLower.includes('outside');
    const hasHoldBreath = respLower.includes('breath') || respLower.includes('hold') || respLower.includes('mask') || respLower.includes('respirator');
    const hasBSO = respLower.includes('bso') || respLower.includes('officer') || respLower.includes('sign') || respLower.includes('warn');

    if (hasHoldBreath) {
      riskMitigation += 25;
      correct.push('Held breath immediately to prevent inhalation of potentially contaminated aerosols.');
    } else {
      missed.push('Should hold breath instantly upon recognizing a possible aerosol release to limit exposure.');
    }

    if (hasEvac) {
      completeness += 25;
      riskMitigation += 20;
      correct.push('Evacuated the room immediately and shut the door to allow negative air pressure systems to run.');
    } else {
      missed.push('Failed to state that all occupants should evacuate the BSL-3 laboratory immediately.');
    }

    if (hasWait) {
      accuracy += 25;
      correct.push('Waited 30 minutes before re-entering to allow aerosols to settle and HEPA filters to cycle.');
    } else {
      missed.push('Did not mandate a 30-minute settling period before attempting to inspect the centrifuge.');
    }

    if (hasBSO) {
      communication += 35;
      completeness += 20;
      correct.push('Alerted the BSO and posted hazard warning signs outside the locked entrance.');
    } else {
      missed.push('Neglected to log emergency notifications and post restricting signage at the entrance.');
    }

    keyRule = 'In suspected aerosol releases, evacuate immediately, close doors, wait 30 minutes for air exchanges, and notify the BSO.';
    overall = 'Excellent grasp of aerosol safety parameters. Aerosolized agents represent containment breaches where immediate self-isolation is the primary goal.';

  } else { // Lab fire
    const hasAlarm = respLower.includes('alarm') || respLower.includes('pull') || respLower.includes('shout') || respLower.includes('siren');
    const hasEvac = respLower.includes('evacuate') || respLower.includes('leave') || respLower.includes('exit') || respLower.includes('door');
    const hasSecure = respLower.includes('secure') || respLower.includes('close') || respLower.includes('cap') || respLower.includes('incubator') || respLower.includes('hood');
    const hasExtinguish = respLower.includes('extinguish') || respLower.includes('fire') || respLower.includes(' extinguisher') || respLower.includes('co2');

    if (hasAlarm) {
      communication += 30;
      correct.push('Triggered the building fire alarm and alerted lab colleagues.');
    } else {
      missed.push('Failed to sound the manual fire alarm pulls inside the laboratory area.');
    }

    if (hasSecure) {
      accuracy += 20;
      riskMitigation += 20;
      correct.push('Attempted to quickly close biohazard containers to prevent release during the fire.');
    } else {
      missed.push('Left culture containers open, exposing pathogens to potential fire-driven convection currents.');
    }

    if (hasEvac) {
      completeness += 25;
      riskMitigation += 25;
      correct.push('Evacuated the building and gathered at the designated assembly point.');
    } else {
      missed.push('Ensure complete evacuation is prioritized over fighting a growing fire.');
    }

    if (hasExtinguish && respLower.includes('safe')) {
      accuracy += 15;
      correct.push('Evaluated if the fire was small enough to safely suppress using a carbon dioxide extinguisher.');
    }

    keyRule = 'Life safety is paramount. Secure infectious samples only if it can be done instantly without threat, then sound the alarm and evacuate.';
    overall = 'You demonstrated core evacuation protocol compliance. Always prioritize personnel safety over containment, but make rapid attempts to close biohazard flasks if safe.';
  }

  // Adjust scores to range
  completeness = Math.min(100, Math.max(30, completeness));
  accuracy = Math.min(100, Math.max(30, accuracy));
  riskMitigation = Math.min(100, Math.max(30, riskMitigation));
  communication = Math.min(100, Math.max(30, communication));

  const averageScore = Math.round((completeness + accuracy + riskMitigation + communication) / 4);

  let grade = 'Inadequate';
  if (averageScore >= 80) grade = 'Excellent';
  else if (averageScore >= 65) grade = 'Good';
  else if (averageScore >= 45) grade = 'Needs Improvement';

  // XP: 30 for Excellent, 20 for Good, 10 for Needs Improvement, 5 for Inadequate
  let xp = 5;
  if (grade === 'Excellent') xp = 30;
  else if (grade === 'Good') xp = 20;
  else if (grade === 'Needs Improvement') xp = 10;

  return {
    completeness_score: completeness,
    accuracy_score: accuracy,
    risk_mitigation_score: riskMitigation,
    communication_score: communication,
    score: averageScore,
    grade,
    correct_steps: correct,
    missed_steps: missed.length ? missed : ['None! Outstanding adherence to biosafety protocol.'],
    key_rule: keyRule,
    overall_feedback: overall,
    xp
  };
}

router.post('/evaluate', requireAuth, async (req, res) => {
  const uid = req.user.uid;
  const { scenarioIndex, response, apiKeyOverride } = req.body;

  if (scenarioIndex === undefined || !response) {
    return res.status(400).json({ error: 'Missing scenarioIndex or response text.' });
  }

  const s = scenarios[scenarioIndex];
  if (!s) {
    return res.status(404).json({ error: 'Scenario index out of range.' });
  }

  try {
    let evaluation;
    const apiKey = apiKeyOverride || process.env.GROQ_API_KEY;

    if (apiKey) {
      console.log(`🤖 Requesting Groq Llama3 AI evaluation for ${s.title}...`);
      
      const prompt = `You are an expert Biosafety Officer evaluating a student response.
      
      SCENARIO (${s.bsl}): ${s.text}
      
      STUDENT RESPONSE: "${response}"
      
      You must evaluate the response on 4 sub-metrics:
      1. Completeness: Check if they did all required stages (alerting, containment, decontamination, notification).
      2. Accuracy: Correct procedures used (e.g. disinfectants, contact times, evacuation steps).
      3. Risk Mitigation: Exposure prevention and containment.
      4. Communication: Alerts and notifications.
      
      Return ONLY a JSON object. Do not include markdown codeblocks, do not write text wrappers.
      Your response MUST have this structure:
      {
        "completeness_score": <number 0-100>,
        "accuracy_score": <number 0-100>,
        "risk_mitigation_score": <number 0-100>,
        "communication_score": <number 0-100>,
        "score": <number, overall average 0-100>,
        "grade": "<Excellent|Good|Needs Improvement|Inadequate>",
        "correct_steps": ["<string, action done right 1>", "<string, 2>"],
        "missed_steps": ["<string, missed action 1>", "<string, 2>"],
        "key_rule": "<string, 1 critical rule for this scenario>",
        "overall_feedback": "<string, overall guidance 2-3 sentences>"
      }`;

      try {
        const responseAi = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: 'llama3-70b-8192',
            messages: [{ role: 'user', content: prompt }],
            response_format: { type: 'json_object' }
          })
        });

        const d = await responseAi.json();
        if (d.error) {
          throw new Error(d.error.message);
        }

        const rawText = d.choices[0].message.content.trim();
        const jsonText = rawText.replace(/```json|```/g, '').trim();
        evaluation = JSON.parse(jsonText);

        // Assign XP based on score
        let xp = 5;
        if (evaluation.score >= 80) xp = 30;
        else if (evaluation.score >= 65) xp = 20;
        else if (evaluation.score >= 45) xp = 10;
        evaluation.xp = xp;

      } catch (err) {
        console.error('Groq API call failed. Falling back to keyword evaluator:', err.message);
        evaluation = generateMockEvaluation(s.title, response);
      }
    } else {
      console.log('ℹ️ Groq API Key not set. Using local Mock Evaluation engine.');
      evaluation = generateMockEvaluation(s.title, response);
    }

    // 2. Save Simulator Attempt
    const attempt = {
      uid,
      scenarioTitle: s.title,
      bsl: s.bsl,
      userResponse: response.trim(),
      score: evaluation.score,
      grade: evaluation.grade,
      feedback: {
        completeness_score: evaluation.completeness_score,
        accuracy_score: evaluation.accuracy_score,
        risk_mitigation_score: evaluation.risk_mitigation_score,
        communication_score: evaluation.communication_score,
        correct_steps: evaluation.correct_steps || [],
        missed_steps: evaluation.missed_steps || [],
        key_rule: evaluation.key_rule || '',
        overall_feedback: evaluation.overall_feedback || ''
      },
      xpEarned: evaluation.xp,
      timestamp: new Date().toISOString()
    };

    await db.collection('simulatorAttempts').add(attempt);

    // 3. Update User Profile XP and Scenarios Completed Count
    const userRef = db.collection('users').doc(uid);
    const userDoc = await userRef.get();
    
    if (userDoc.exists) {
      const userData = userDoc.data();
      
      // Write Anonymized Research Log
      const researchLog = {
        researchUid: userData.researchUid || `RES-GUEST-${userData.uid.substring(5)}`,
        eventType: 'SIMULATOR_SUBMIT',
        department: userData.department,
        semester: userData.semester,
        timestamp: new Date().toISOString(),
        details: {
          scenarioTitle: s.title,
          bsl: s.bsl,
          score: evaluation.score,
          grade: evaluation.grade,
          completeness: evaluation.completeness_score,
          accuracy: evaluation.accuracy_score,
          mitigation: evaluation.risk_mitigation_score,
          communication: evaluation.communication_score,
          responseLength: response.length,
          missedStepsCount: evaluation.missed_steps?.filter(item => !item.includes('None')).length || 0
        }
      };
      await db.collection('researchLogs').add(researchLog);

      const updatedXp = (userData.xp || 0) + evaluation.xp;
      const updatedScenariosCount = (userData.scenariosCompleted || 0) + 1;
      
      await userRef.update({
        xp: updatedXp,
        scenariosCompleted: updatedScenariosCount
      });
      
      console.log(`🧠 AI Evaluation saved for ${userData.name}: ${evaluation.grade} (+${evaluation.xp} XP).`);
    }

    res.json(evaluation);

  } catch (error) {
    console.error('Simulator evaluation error:', error);
    res.status(500).json({ error: 'Server error during scenario evaluation: ' + error.message });
  }
});

// Fetch all attempts for a user
router.get('/attempts', requireAuth, async (req, res) => {
  const uid = req.user.uid;

  try {
    const attemptsSnapshot = await db.collection('simulatorAttempts').get();
    const attempts = [];
    
    attemptsSnapshot.docs.forEach(doc => {
      const data = doc.data();
      if (data.uid === uid) {
        attempts.push(data);
      }
    });

    // Sort by timestamp descending
    attempts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json(attempts);
  } catch (error) {
    console.error('Error fetching simulator attempts:', error);
    res.status(500).json({ error: 'Server error loading simulator attempts.' });
  }
});

export default router;
