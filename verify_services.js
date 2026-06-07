async function testServices() {
  console.log('Testing services...');

  const token = 'BIO-2026-001';
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  try {
    // 1. Test ML Service Health
    console.log('\n--- 1. ML Service Health Check ---');
    const mlHealthRes = await fetch('http://localhost:8088/health');
    const mlHealth = await mlHealthRes.json();
    console.log('Status Code:', mlHealthRes.status);
    console.log('Response:', mlHealth);

    // 2. Test ML Service Stats
    console.log('\n--- 2. ML Service Stats Check ---');
    const mlStatsRes = await fetch('http://localhost:8088/model/stats');
    const mlStats = await mlStatsRes.json();
    console.log('Status Code:', mlStatsRes.status);
    console.log('Response:', mlStats);

    // 3. Test Backend Health
    console.log('\n--- 3. Backend Health Check ---');
    const backendHealthRes = await fetch('http://localhost:5000/api/health');
    const backendHealth = await backendHealthRes.json();
    console.log('Status Code:', backendHealthRes.status);
    console.log('Response:', backendHealth);

    // 4. Test Backend Pathogens API (requiring Auth)
    console.log('\n--- 4. Backend Pathogens API Check ---');
    const pathogensRes = await fetch('http://localhost:5000/api/pathogens', { headers });
    const pathogens = await pathogensRes.json();
    console.log('Status Code:', pathogensRes.status);
    console.log('Response Count:', Array.isArray(pathogens) ? pathogens.length : 'Not an array');
    if (Array.isArray(pathogens) && pathogens.length > 0) {
      console.log('Sample Pathogen:', pathogens[0].scientificName);
    }

    // 5. Test Backend ML BSL Classify API (requiring Auth & proxying to ML service)
    console.log('\n--- 5. Backend ML BSL Classify API Check ---');
    const classifyRes = await fetch('http://localhost:5000/api/ml/classify', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        transmission_aerosol: true,
        transmission_contact: false,
        transmission_vector: false,
        transmission_droplet: false,
        mortality_rate_high: 0.1,
        treatment_available: true,
        vaccine_available: true,
        select_agent: false,
        infectious_dose_low: 1000.0
      })
    });
    const classification = await classifyRes.json();
    console.log('Status Code:', classifyRes.status);
    console.log('Response:', classification);

    // 6. Test Backend ML Response Scorer API (requiring Auth & proxying to ML service)
    console.log('\n--- 6. Backend ML Response Scorer Check ---');
    const scoreRes = await fetch('http://localhost:5000/api/ml/score-response', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        text: 'I would alert the laboratory supervisor immediately, ask others to evacuate the area, put on appropriate personal protective equipment like gloves and a face shield, place paper towels over the spill, apply freshly prepared 10% bleach, wait for 20 minutes contact time, and discard all materials into a biohazard bin.',
        bsl_context: 2,
        scenario_type: 'spill'
      })
    });
    const scoreData = await scoreRes.json();
    console.log('Status Code:', scoreRes.status);
    console.log('Response:', scoreData);

  } catch (error) {
    console.error('An error occurred during testing:', error);
  }
}

testServices();
