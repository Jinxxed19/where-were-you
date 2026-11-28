/* Where Were You? — scene file (Script v2)
   Edit this file to change the story. The engine (index.html) reads it as-is.

   Node types
     title    title screen with a Begin button
     consent  one-screen consent
     sam      SAM sliders (valence, arousal, dominance)
     shot     a clip, a still or black; kind: 'video' | 'still' | 'black'
     choice   untimed choices over a waiting loop
     replay, thought, urge, body, emotion, meaning, logbook, debrief   reflection screens (reflection.js)
     end      thank-you screen with Play again

   Shot fields
     id, kind, src (video in media/), still (image in media/), dur (seconds; videos default to their length)
     subs: [{t, te, who, hi, en}]   t/te = start/end seconds, hi = the Hindi line (romanised), en = English subtitle
     placeholder: true              a stand-in until the real clip exists; shows its label and the Hindi line
     label                          what the real clip will show
     light: 'L1'…'L6'               lamp-pool light cue
     sound: 'S1'…'S5'               adds that sound layer; soundOff: true cuts every layer (the twist)
     bed: 'corridor' | 'office'      background bed from this shot on (air and distant traffic; the office adds fan and hum)
     sfx: ['footsteps', 'knock@1.0'] one-shot sounds, with an optional start time
     choicesAt                      on a question clip: when the choices may appear (seconds)
     cut: 'match'                   no blink or fade into this shot (same frame continues)
*/
window.SCENE = {
  media: 'media/',
  flow: [
    { type: 'title', section: 'Start' },
    { type: 'consent', section: 'Consent' },
    { type: 'sam', id: 'SAM-0', section: 'SAM-0', title: 'Before we begin, how do you feel right now?' },

    /* ---------- Scene 1: setup ---------- */
    { type: 'shot', id: 'S1-01', section: 'Scene 1', sceneStart: true, bed: 'corridor', kind: 'black', dur: 4.5,
      caption: 'Design Block, 8:34 pm', sfx: ['footsteps@0.3'], light: 'L1' },
    { type: 'shot', id: 'S1-02', kind: 'video', src: 'S1-02.mp4', label: 'Corridor, the SECURITY door, your hand knocks',
      subs: [{ t: 4.8, te: 6.2, who: 'Rao (off screen)', hi: 'Aa jaiye.', en: 'Come in.' }] },
    { type: 'shot', id: 'S1-03', bed: 'office', kind: 'video', src: 'S1-03.mp4', label: 'You sit down; Meena turns to look',
      sound: 'S1', subs: [{ t: 1.6, te: 5.2, who: 'Rao', hi: 'Baithiye. Zyada time nahi lagega.', en: "Have a seat. This won't take long." }] },
    { type: 'shot', id: 'S1-04', kind: 'video', src: 'S1-04.mp4', label: 'Rao writing', choicesAt: 4.0,
      subs: [{ t: 1.5, te: 3.9, who: 'Rao', hi: 'Aap shaam ko Design building mein the?', en: 'You were in the Design building this evening?' }] },
    // Every option must still make sense before the fixed reaction that follows it (R0 "Theek hai", R1 "Lab 204. Theek hai").
    { type: 'choice', id: 'C0', ex: 0, idle: { kind: 'video', src: 'IDLE-0.mp4' }, options: [
      { code: 'C', text: 'Haan, lagbhag aath baje tak.', en: 'Yes, until about eight.' },
      { code: 'B', text: 'Haan.', en: 'Yes.' },
      { code: 'D', text: 'Haan. Kyun, kya hua?', en: 'Yes. Why, what happened?' } ] },
    { type: 'shot', id: 'R0', kind: 'video', src: 'R0.mp4', label: 'Rao nods and writes',
      subs: [{ t: 1.55, te: 2.6, who: 'Rao', hi: 'Theek hai.', en: 'Okay.' }] },

    /* ---------- Scene 2: questioning ---------- */
    { type: 'shot', id: 'Q1', section: 'Exchange 1', kind: 'video', src: 'Q1.mp4', light: 'L2', sound: 'S2', choicesAt: 6.7,
      subs: [{ t: 3.7, te: 6.6, who: 'Rao', hi: 'Saat se aath ke beech aap kahan the, bata sakte hain?', en: 'Can you tell me where you were between seven and eight?' }] },
    { type: 'choice', id: 'C1', ex: 1, idle: { kind: 'video', src: 'IDLE-1.mp4' }, options: [
      { code: 'C', text: 'Lab 204 mein. Project ka kaam chal raha tha, aath baje tak.', en: 'In Lab 204. I was working on my project until eight.' },
      { code: 'B', text: 'Lab 204 mein.', en: 'In Lab 204.' },
      { code: 'D', text: 'Lab 204 mein tha. Par aap mujhse kyun pooch rahe hain?', en: 'I was in Lab 204. But why are you asking me?' } ] },
    { type: 'shot', id: 'R1', kind: 'video', src: 'R1.mp4', label: 'Rao writes; Meena glances at the monitor',
      subs: [{ t: 2.0, te: 5.2, who: 'Rao', hi: 'Lab 204. Theek hai.', en: 'Lab 204. Okay.' }] },

    { type: 'shot', id: 'Q2', section: 'Exchange 2', kind: 'video', src: 'Q2.mp4', label: 'Rao, head down, asks', choicesAt: 4.6,
      light: 'L3', sound: 'S3', subs: [{ t: 2.9, te: 4.4, who: 'Rao', hi: 'Aapke saath koi aur bhi tha wahan?', en: 'Was anyone else there with you?' }] },
    { type: 'choice', id: 'C2', ex: 2, options: [
      { code: 'C', text: 'Batch ke do-teen log the. Wo saade saat baje tak nikal gaye.', en: 'Two or three people from my batch. They left by about seven-thirty.' },
      { code: 'B', text: 'Nahi, zyada koi nahi.', en: 'No, not really anyone.' },
      { code: 'D', text: 'Lab mein kaun aaya-gaya, uska hisaab mere paas nahi hai.', en: 'I don\'t keep track of who comes and goes in the lab.' } ] },
    // Branch: an answer that leaves out the detail gets one follow-up question. Follow-ups only ever ask for missing information,
    // never react to tone, so the debrief can still say they would have reacted the same way to anything you said.
    { type: 'shot', id: 'Q2f', when: { choice: 'C2', codes: ['B', 'D'] }, kind: 'video', src: 'Q2f.mp4', choicesAt: 3.1,
      label: 'Rao, head down, asks again', subs: [{ t: 1.05, te: 2.95, who: 'Rao', hi: 'Matlab koi tha, ya nahi tha?', en: 'Meaning, was someone there or not?' }] },
    { type: 'choice', id: 'C2f', ex: 2, when: { choice: 'C2', codes: ['B', 'D'] }, options: [
      { code: 'C', text: 'Do-teen log the, saade saat tak chale gaye.', en: 'Two or three people. They left by seven-thirty.' },
      { code: 'B', text: 'Haan, ek-do log the.', en: 'Yes, one or two people.' },
      { code: 'D', text: 'Bataya na, dhyaan nahi diya.', en: "I told you, I didn't pay attention." } ] },
    { type: 'shot', id: 'R2', kind: 'video', src: 'R2.mp4', label: 'Rao and Meena exchange a look',
      subs: [{ t: 6.2, te: 7.6, who: 'Rao', hi: 'Hmm.', en: 'Hmm.' }] },

    { type: 'shot', id: 'Q3', section: 'Exchange 3', kind: 'video', src: 'Q3.mp4', label: 'Rao asks; Meena by the monitor', choicesAt: 5.4,
      light: 'L4', sound: 'S4', subs: [{ t: 1.35, te: 5.2, who: 'Rao', hi: 'Doosri table pe ek laptop dekha tha aapne? Silver colour ka.', en: 'Did you notice a laptop on the second table? A silver one.' }] },
    { type: 'choice', id: 'C3', ex: 3, options: [
      { code: 'C', text: 'Shayad haan. Khidki ke paas ek charge ho raha tha.', en: 'Maybe, yes. One was charging near the window.' },
      { code: 'B', text: 'Dhyaan nahi diya.', en: 'I didn\'t notice.' },
      { code: 'D', text: 'Doosron ke saamaan pe meri nazar nahi jaati.', en: 'I don\'t look at other people\'s things.' } ] },
    { type: 'shot', id: 'R3', kind: 'video', src: 'R3.mp4', label: 'Meena speaks for the first time; Rao writes for four seconds',
      subs: [{ t: 0.3, te: 2.0, who: 'Meena', hi: 'Saat baje toh wahin tha.', en: 'It was there at seven.' }] },

    { type: 'shot', id: 'Q4', section: 'Exchange 4', kind: 'video', src: 'Q4.mp4', label: 'Rao asks, still writing', choicesAt: 4.8,
      light: 'L5', sound: 'S5', subs: [{ t: 1.55, te: 4.6, who: 'Rao', hi: 'Aur aap nikle kitne baje the? Exact time.', en: 'And you left at what time, exactly?' }] },
    { type: 'choice', id: 'C4', ex: 4, options: [
      { code: 'C', text: 'Aath ke aas-paas. Messages mein exact time dikh jaayega, dikha doon?', en: 'Around eight. My messages will show the exact time, shall I show you?' },
      { code: 'B', text: 'Lagbhag aath.', en: 'About eight.' },
      { code: 'D', text: 'Bataya na, aath ke aas-paas.', en: 'I told you, around eight.' } ] },
    { type: 'shot', id: 'Q4f', when: { choice: 'C4', codes: ['B', 'D'] }, kind: 'video', src: 'Q4f.mp4', choicesAt: 3.6,
      label: 'Rao, still writing, asks for the exact time', subs: [{ t: 1.25, te: 3.5, who: 'Rao', hi: 'Aath baj ke kitne minute? Exact chahiye.', en: 'Eight and how many minutes? We need it exact.' }] },
    { type: 'choice', id: 'C4f', ex: 4, when: { choice: 'C4', codes: ['B', 'D'] }, options: [
      { code: 'C', text: 'Aath baj ke paanch-saat minute. Gate pe sign kiya tha.', en: 'Five or seven past eight. I signed out at the gate.' },
      { code: 'B', text: 'Aath baj ke dus.', en: 'Ten past eight.' },
      { code: 'D', text: 'Minute kaun yaad rakhta hai?', en: 'Who remembers the minutes?' } ] },
    { type: 'shot', id: 'R4', kind: 'video', src: 'R4.mp4', label: 'Rao closes the logbook; silence; Meena says something to Rao, not to you',
      subs: [{ t: 3.95, te: 6.4, who: 'Meena (to Rao)', hi: 'Bas, sir. Itna kaafi hai.', en: "That's enough, sir." }] },

    /* ---------- Scene 3: the twist ---------- */
    // v2: T1a removed. It started the smile that led into "Shukriya, isse kaafi madad mili", and its look-up repeated the
    // first second of T1b. T1b opens on the same frame R4 ends on: Rao looks down, looks up at you, then explains.
    { type: 'shot', id: 'T1b', section: 'Twist', kind: 'video', src: 'T1b.mp4', label: 'Rao looks up at you, then points at the monitor showing NO SIGNAL',
      subs: [{ t: 1.4, te: 9.0, who: 'Rao', hi: 'Us floor ke cameras saat se aath band the. Toh building mein jo bhi tha, sabse pooch rahe hain ki shaam ko kya-kya hua.', en: "The cameras on that floor were down from seven to eight, so we're asking everyone who was in the building to help us piece the evening together." }] },
    { type: 'shot', id: 'T1c', kind: 'video', src: 'T1c.mp4', label: 'Meena speaks; the overhead tube light flickers on',
      light: 'L6@5.0', soundOff: 5.0,
      subs: [{ t: 1.8, te: 5.3, who: 'Meena', hi: 'Aap saatve hain jinse humne baat ki. Aakhri aadha ghanta ab clear hai.', en: "You're the seventh person we've spoken to. The last half hour is clear now." }] },
    // v2: ends after "Aap ja sakte hain." (the "time dene ke liye shukriya" is cut)
    { type: 'shot', id: 'T1d', kind: 'video', src: 'T1d_v2.mp4', label: 'Full room light; Rao closes the matter',
      subs: [{ t: 1.3, te: 2.9, who: 'Rao', hi: 'Aap ja sakte hain.', en: 'You can go.' }] },
    // v2: T2_v2 starts once the door is already shut (T2 from 3.6 s); the hand pushing it closed is cut
    { type: 'shot', id: 'T2', bed: 'corridor', kind: 'video', src: 'T2_v2.mp4', label: 'The office door shut behind you; you turn into the empty corridor' },
    { type: 'shot', id: 'HOLD', kind: 'black', dur: 3, sceneEnd: true, silence: true },

    { type: 'sam', id: 'SAM-1', section: 'SAM-1', title: 'Right now, how do you feel?' },

    /* ---------- Reflection (reflection.js) ---------- */
    // Replay: outside view from behind your chair. You are pixelated and silent; the guards' lines are the exact audio from the scene,
    // and your own chosen line appears beside you during `you` (segment-local seconds).
    // in/dur trim each clip's silent head and tail so the four exchanges run on with a short crossfade (times in subs/you stay in clip seconds)
    { type: 'replay', section: 'Reflection', segments: [
      { id: 'RP-1', ex: 1, src: 'RP-1b.mp4', in: 0.6, dur: 8.1, label: 'Exchange 1 · from behind your chair', you: { t: 5.0, te: 6.9 },
        subs: [{ t: 1.95, te: 4.95, en: 'Can you tell me where you were between seven and eight?' }, { t: 6.6, te: 8.2, en: 'Lab 204. Okay.' }] },
      { id: 'RP-2', ex: 2, src: 'RP-2b.mp4', in: 1.15, dur: 8.15, label: 'Exchange 2 · the exchanged look', you: { t: 3.3, te: 5.6 },
        subs: [{ t: 1.85, te: 3.3, en: 'Was anyone else there with you?' }, { t: 7.7, te: 8.9, en: 'Hmm.' }] },
      { id: 'RP-3', ex: 3, src: 'RP-3b.mp4', in: 0.75, dur: 7.6, label: 'Exchange 3 · Meena speaks', you: { t: 4.7, te: 6.8 },
        subs: [{ t: 1.35, te: 4.8, en: 'Did you notice a laptop on the second table? A silver one.' }, { t: 6.7, te: 8.0, en: 'It was there at seven.' }] },
      { id: 'RP-4', ex: 4, src: 'RP-4b.mp4', in: 0.95, dur: 8.65, label: 'Exchange 4 · logbook closes', you: { t: 4.85, te: 7.0 },
        subs: [{ t: 1.65, te: 4.9, en: 'And you left at what time, exactly?' }, { t: 7.1, te: 8.7, en: "Meena, to Rao: That's enough, sir." }] } ] },
    // replay now ends with "what caught your attention" on the marked frame (was a separate Notice screen)
    { type: 'thought' },                         // pick the thought (no typing) + how sure you were that they suspected you
    { type: 'urge' },                            // what you felt like doing at the marked moment
    { type: 'feel', section: 'Feeling' },        // emotion word + strength, on one screen
    { type: 'logbook', section: 'Logbook', entries: [
      '8:36 pm · Student, Design block',
      'Lab 204 · 7:00 to about 8:00 pm',
      'Batchmates left about 7:30',
      'Silver laptop charging by window, table 2',
      'Left about 8:00',
      '→ 7–8 pm timeline for Lab 204 now clear' ] },
    { type: 'sam', id: 'SAM-2', section: 'SAM-2', title: 'And now?' },
    { type: 'debrief', section: 'Debrief' },
    { type: 'end', section: 'End' }
  ]
};
