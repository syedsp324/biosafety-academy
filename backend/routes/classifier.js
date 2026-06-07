import express from 'express';
import { db } from '../config/firebase.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/classify', requireAuth, async (req, res) => {
  const uid = req.user.uid;
  const { pathogenName, transmissionMode, mortalityRate, treatmentAvailability, vaccineAvailability } = req.body;

  if (!pathogenName || !transmissionMode || !mortalityRate || !treatmentAvailability || !vaccineAvailability) {
    return res.status(400).json({ error: 'All fields are required to calculate BSL classification.' });
  }

  try {
    // ── 1. DETERMINISTIC BSL DETERMINATION ──
    let recommendedBsl = 'BSL-1';
    
    const isAerosol = transmissionMode === 'Aerosol';
    const isHighMortality = mortalityRate === 'High';
    const isMediumMortality = mortalityRate === 'Medium';
    const noTreatment = treatmentAvailability === 'No';
    const noVaccine = vaccineAvailability === 'No';

    if (isHighMortality && noTreatment && noVaccine && isAerosol) {
      recommendedBsl = 'BSL-4';
    } else if (isAerosol || (isHighMortality && noTreatment)) {
      recommendedBsl = 'BSL-3';
    } else if (isMediumMortality || isHighMortality || transmissionMode === 'Contact' || transmissionMode === 'Vector') {
      recommendedBsl = 'BSL-2';
    } else {
      recommendedBsl = 'BSL-1';
    }

    // ── 2. RISK SCORE CALCULATION (10 - 100) ──
    let riskScore = 10;
    
    // Mortality influence
    if (isHighMortality) riskScore += 40;
    else if (isMediumMortality) riskScore += 20;
    else riskScore += 5;

    // Transmission influence
    if (transmissionMode === 'Aerosol') riskScore += 30;
    else if (transmissionMode === 'Vector') riskScore += 20;
    else if (transmissionMode === 'Contact') riskScore += 15;
    else riskScore += 10; // Ingestion

    // Countermeasures influence
    if (noTreatment) riskScore += 15;
    if (noVaccine) riskScore += 15;

    riskScore = Math.min(100, Math.max(10, riskScore));

    // ── 3. GENERATE RECOMMENDATIONS ──
    let ppeRecommendation = '';
    let containmentRecommendation = '';

    switch (recommendedBsl) {
      case 'BSL-4':
        ppeRecommendation = 'Full-body positive pressure protective suit (hazmat) supplied with breathing air, double-layered nitrile gloves, chemical-resistant safety boots.';
        containmentRecommendation = 'Dedicated isolation facility, isolated air supply and negative pressure environment, Class III Biological Safety Cabinet (glove box), autoclave decontamination of all liquid effluent.';
        break;
      case 'BSL-3':
        ppeRecommendation = 'Solid-front protective laboratory gown, double gloves, protective eyewear (safety goggles), respiratory protection (N95 respirator, P100, or PAPR).';
        containmentRecommendation = 'Class II Biological Safety Cabinet (BSC) for all procedures, directional airflow (negative air pressure), restricted double-door entry vestibule, autoclave in-facility.';
        break;
      case 'BSL-2':
        ppeRecommendation = 'Standard laboratory coat, single gloves (nitrile or latex), protective eyewear (safety glasses). Face shield required for aerosol-generating procedures.';
        containmentRecommendation = 'Class II Biological Safety Cabinet (BSC) for splash/aerosol-generating procedures, biohazard signs posted at entrance, access restricted to trained staff, autoclave available for waste.';
        break;
      case 'BSL-1':
      default:
        ppeRecommendation = 'Standard lab coat, disposable gloves, safety glasses.';
        containmentRecommendation = 'Standard open laboratory work bench, handwashing sink at exit, easily cleanable chemical-resistant surface coatings, mechanical general ventilation.';
        break;
    }

    const classification = {
      uid,
      pathogenName: pathogenName.trim(),
      transmissionMode,
      mortalityRate,
      treatmentAvailability,
      vaccineAvailability,
      recommendedBsl,
      riskScore,
      ppeRecommendation,
      containmentRecommendation,
      timestamp: new Date().toISOString()
    };

    // 4. Save to Firestore / Mock DB
    await db.collection('classifications').add(classification);

    const userDoc = await db.collection('users').doc(uid).get();
    const userData = userDoc.exists ? userDoc.data() : { uid };
    
    // Write Anonymized Research Log
    const researchLog = {
      researchUid: userData.researchUid || `RES-GUEST-${uid.substring(5)}`,
      eventType: 'CLASSIFIER_SUBMIT',
      department: userData.department || 'General Science',
      semester: userData.semester || 'Semester 1',
      timestamp: new Date().toISOString(),
      details: {
        pathogenName: pathogenName.trim(),
        transmissionMode,
        mortalityRate,
        recommendedBsl,
        riskScore
      }
    };
    await db.collection('researchLogs').add(researchLog);

    console.log(`🧬 Pathogen Classify: ${pathogenName} -> ${recommendedBsl} (Risk: ${riskScore}%) for user: ${uid}`);

    res.json(classification);

  } catch (error) {
    console.error('Pathogen classification error:', error);
    res.status(500).json({ error: 'Server error calculating pathogen classification.' });
  }
});

// Fetch classification logs
router.get('/history', requireAuth, async (req, res) => {
  const uid = req.user.uid;

  try {
    const listSnapshot = await db.collection('classifications').get();
    const history = [];
    
    listSnapshot.docs.forEach(doc => {
      const data = doc.data();
      if (data.uid === uid) {
        history.push(data);
      }
    });

    // Sort by newest
    history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    res.json(history);

  } catch (error) {
    console.error('Error fetching classifications:', error);
    res.status(500).json({ error: 'Server error loading classifications.' });
  }
});

export default router;
