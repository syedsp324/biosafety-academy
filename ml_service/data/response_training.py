import json
import os
import random

def generate_training_data():
    samples = []
    
    # 1. Very Poor Responses (Score 10 - 25)
    poor_templates = [
        "I don't know what to do in this situation, I would probably panic and run.",
        "Just clean it up with some water and throw the glass in the trash bin.",
        "I would just ignore the spill and wait for someone else to notice and clean it.",
        "Use a cloth to wipe the liquid up. No need for special gear since it's just E. coli.",
        "I will tell my friend to help me clean it up using soap and water, then continue my work.",
        "I would check if I got dirty, if not I would leave the room immediately.",
        "Pour water over the spill and dry it with paper towels. Put towels in regular garbage.",
        "Pick up the broken glass with my hands and put it in the sink.",
        "Try to blow air on it or sweep it away. Keep working until the shift ends.",
        "I'll run out of the building immediately and go home without telling anyone."
    ]
    
    # 2. Vague Responses (Score 25 - 50)
    vague_templates = [
        "I would put on gloves and clean it up. Then tell my supervisor.",
        "Alert nearby people. Don some gloves and use bleach on the spill. Then wipe it.",
        "I would leave the area, wash my hands, and tell the biosafety officer about the incident.",
        "Cover the spill with paper towels and pour some disinfectant. Throw it away after a while.",
        "Get a lab coat, pick up the glass, use ethanol to clean the surface, and report it.",
        "Tell everyone in the lab. Put on safety glasses and clean it up using sanitizer.",
        "Immediately wash the wound with soap and water if I got cut, then tell someone.",
        "Evacuate the lab immediately, close the door, and contact emergency services.",
        "Put on gloves, spray the area with disinfectant, wipe it off, and log it in the book.",
        "Alert others, use a broom to sweep the glass, and put bleach on the liquid."
    ]

    # 3. Fair Responses (Score 50 - 70)
    fair_templates = [
        "I will alert nearby colleagues. Then I will don gloves and a lab coat. I'll cover the spill with paper towels, pour bleach, and wait for 10 minutes. Then wipe it and throw it in the biohazard bag.",
        "First, warn everyone in the room. Put on gloves and safety goggles. Cover the spill with paper towels and soak with 10% bleach. Let it sit for 15 minutes. Wipe it up and report to the supervisor.",
        "Immediately wash the needle cut under running water with soap for a few minutes. Inform the lab supervisor and seek medical advice at the clinic.",
        "Hold breath, leave the room immediately to prevent breathing aerosols. Notify the biosafety officer. Wait 20 minutes before going back in with a respirator to check the centrifuge.",
        "Sound the alarm for the fire. Tell colleagues to exit. Try to cover the culture flasks, then leave the building to the assembly point.",
        "Alert personnel, get the spill kit, wear proper PPE (gloves, coat). Cover with towels, apply disinfectant, wait 10 mins, discard in biohazard container, wash hands, and log.",
        "Notify coworkers, put on protective eyewear and double gloves. Wipe with disinfectant towels, leave for 15 minutes, dispose in biohazardous bin, and report the incident.",
        "If needlestick occurs, squeeze the wound under running water to flush, wash with soap, notify supervisor, and go to hospital for checks.",
        "If centrifuge breaks, exit the lab immediately to let aerosols settle. Post a warning sign, alert BSO, and wait 30 minutes before cleaning.",
        "Alert others, wear standard PPE, soak the culture spill in disinfectant, wait 15 minutes, put waste in autoclave bags, and write an incident report."
    ]

    # 4. Good Responses (Score 70 - 85)
    good_templates = [
        "I will immediately alert all lab personnel of the biohazard spill. I will don appropriate PPE including double gloves, lab coat, and face shield. I will cover the spill with paper towels, apply 10% bleach, and allow 20 minutes of contact time. Then I'll wipe it, put everything in a biohazard bag, and file an incident report with the BSO.",
        "First, I'd yell to warn colleagues of the culture spill. I'd don double gloves, gown, and safety goggles. I will cover the spill with absorbent paper to contain it, pour fresh bleach working periphery to center, wait 20 minutes, clean it up, discard in biohazard bags, and document in the logbook.",
        "For a needlestick, I will immediately wash the site with soap and water under cold running water, encouraging light bleeding. I will report this immediately to the BSO and supervisor, and visit occupational health within 2 hours for Post-Exposure Prophylaxis (PEP) evaluation.",
        "In case of suspected aerosol release, I will hold my breath and immediately evacuate the BSL-3 laboratory. I will close the door, post a biohazard restricted entry sign, alert the Biosafety Officer, and wait at least 30 minutes for HEPA filters to clear the air before re-entering with a PAPR.",
        "If a fire starts near pathogen flasks, I will secure/cap the flasks if safe, trigger the manual fire alarm, yell to notify coworkers, evacuate the building immediately, and meet at the assembly point to report the biological hazards to the fire department.",
        "Notify personnel immediately. Don full PPE (gloves, gown, goggles, N95). Cover spill with towels. Apply disinfectant, allowing a 20-minute contact time. Clean up, place in autoclave disposal bags, decontaminate the area, and file a formal BSO incident report.",
        "Immediately wash the needlestick wound with soap and water, encouraging blood flow. Notify the supervisor and report to the emergency room for PEP assessment. Record source patient details if known.",
        "Hold breath and exit room immediately. Warn others and lock door. Post biohazard warning sign. Wait 30 minutes for air exchanges. Alert BSO and occupational health.",
        "Alert nearby staff. Don double nitrile gloves, gown, and face shield. Cover spill with paper towels. Soak in 10% bleach for 20 minutes. Pick up broken glass with forceps, put in sharps container, and log.",
        "Trigger fire alarm, warn staff. If safe, close culture containers. Evacuate to assembly point. Report chemical/biological hazards to first responders."
    ]

    # 5. Excellent Responses (Score 85 - 100)
    excellent_templates = [
        "I will immediately notify all personnel in the vicinity and ask them to evacuate. I will don full PPE including a protective gown, safety goggles, and double nitrile gloves. I will cover the spill with absorbent paper towels to suppress aerosols. I will apply a fresh 10% sodium hypochlorite (bleach) solution from the perimeter inwards. I will allow a 20-minute contact time. Afterward, I will clean up the debris, place broken glass in a rigid sharps container using forceps, place soft waste in a red biohazard bag, and file a formal incident report with the Biosafety Officer (BSO) within 24 hours.",
        "I will immediately yell 'Spill!' to alert lab staff. I will don double gloves, gown, face shield, and N95 respirator. I will cover the liquid spill with absorbent towels to contain the spread. I will apply 10% bleach, allowing a full 20 minutes contact time. Using forceps, I will discard broken glass into the yellow sharps container. The towels will go into the biohazard autoclave bag. I will decontaminate the surrounding area, wash my hands, and submit a detailed incident report to the BSO.",
        "For needlestick exposure: I will immediately wash the wound under running water with soap for at least 15 minutes, encouraging bleeding to flush out potential pathogens. I will not apply harsh chemicals like bleach. I will report the incident immediately to the laboratory supervisor and BSO. I will seek immediate medical evaluation at the occupational health clinic within 2 hours for PEP and baseline blood draws, documenting the incident in detail.",
        "Suspected aerosol release: I will hold my breath and exit the BSL-3 room immediately, ensuring the door locks behind me to maintain negative pressure containment. I will alert all colleagues and post a 'Restricted Access - Aerosol Hazard' sign. I will notify the BSO immediately. We must wait 30 minutes for HEPA filters to cycle. Re-entry will require two trained personnel wearing full-body positive pressure suits or PAPRs to decontaminate.",
        "Emergency fire scenario: I will instantly secure and cap the Salmonella culture flasks if safe to do so. I will pull the manual fire alarm pull station and shout to evacuate. I will guide all laboratory personnel to exit through the emergency fire escape to the designated assembly point. I will remain available to inform the arriving fire marshal of the biological agents and their exact location.",
        "Alert personnel, don full protective suit and respirator. Cover dry spill with paper towels, apply 10% hypochlorite working periphery to center, wait 20 minutes, clean up with forceps for glass, discard in autoclave bag, wipe area with 70% ethanol, wash hands, and file a detailed report with the Biosafety Officer.",
        "In needlestick: immediately flush the site with soap and water for 15 minutes, allowing light bleeding. Report to supervisor and BSO. Proceed to occupational health for Post-Exposure Prophylaxis (PEP) within the 2-hour window. Document roll number and source specimen details.",
        "Aerosol containment failure: hold breath, evacuate immediately, close double-doors. Post hazard warning signs. Notify BSO and facilities to verify negative pressure. Wait 30 minutes before re-entering with PAPR and full PPE to inspect centrifuge.",
        "Secure infectious containers, trigger building fire alarm, notify colleagues, exit via emergency routes, assemble at muster point, and inform emergency services of BSL-2 agents present.",
        "Don double gloves, face shield, and gown. Cover culture spill with absorbent towels. Apply 10% bleach, wait 20 minutes contact time, clean up using tongs, deposit in biohazard autoclave bag, wipe surface with 70% ethanol, and log incident report."
    ]

    # Generate 100 samples per tier to get 500 total samples
    random.seed(42)
    
    for _ in range(10):
        for t in poor_templates:
            samples.append({"text": t, "score": random.randint(10, 25)})
        for t in vague_templates:
            samples.append({"text": t, "score": random.randint(26, 50)})
        for t in fair_templates:
            samples.append({"text": t, "score": random.randint(51, 70)})
        for t in good_templates:
            samples.append({"text": t, "score": random.randint(71, 85)})
        for t in excellent_templates:
            samples.append({"text": t, "score": random.randint(86, 100)})

    os.makedirs("ml_service/data", exist_ok=True)
    with open("ml_service/data/training_data.json", "w") as f:
        json.dump(samples, f, indent=2)
    
    print(f"Successfully generated {len(samples)} training samples inside ml_service/data/training_data.json")

if __name__ == "__main__":
    generate_training_data()
