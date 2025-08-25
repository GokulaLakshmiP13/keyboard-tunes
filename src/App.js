import { useEffect, useRef, useState } from "react";
import * as Tone from "tone";

// Map keyboard letters to musical notes (4th octave)
const NOTE_MAP = { c: "C4", d: "D4", e: "E4", f: "F4", g: "G4", a: "A4", b: "B4" };

export default function App() {
  const synthRef = useRef(null);
  const [ready, setReady] = useState(false);
  const activeKeys = useRef(new Set()); // to avoid retrigger while holding

  // Must be triggered by a user gesture
  const startAudio = async () => {
    await Tone.start();
    // PolySynth lets you hold multiple notes together if you want
    synthRef.current = new Tone.PolySynth(Tone.Synth).toDestination();
    setReady(true);
  };

  // Keyboard handling: press = attack, release = release
  useEffect(() => {
    if (!ready) return;

    const onKeyDown = (e) => {
      const key = e.key.toLowerCase();
      const note = NOTE_MAP[key];
      if (!note) return;
      if (activeKeys.current.has(key)) return; // don't retrigger while held
      activeKeys.current.add(key);
      synthRef.current.triggerAttack(note);
    };

    const onKeyUp = (e) => {
      const key = e.key.toLowerCase();
      const note = NOTE_MAP[key];
      if (!note) return;
      activeKeys.current.delete(key);
      synthRef.current.triggerRelease(note);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      // safety: release any stuck notes
      activeKeys.current.forEach((k) => {
        const n = NOTE_MAP[k];
        synthRef.current?.triggerRelease(n);
      });
      activeKeys.current.clear();
    };
  }, [ready]);

  // Click/touch buttons for mouse/mobile
  const clickPlay = (key) => {
    const note = NOTE_MAP[key];
    if (!note || !synthRef.current) return;
    synthRef.current.triggerAttackRelease(note, "8n"); // short blip
  };

  return (
    <div style={{ fontFamily: "system-ui", minHeight: "100vh", display: "grid", placeItems: "center" }}>
      {!ready ? (
        <button onClick={startAudio} style={{ padding: "12px 20px", fontSize: 18, borderRadius: 12 }}>
          Click to Start Audio
        </button>
      ) : (
        <div style={{ textAlign: "center" }}>
          <h1>Keyboard Tunes</h1>
          <p>Press: C D E F G A B (your keyboard) or click below</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            {Object.keys(NOTE_MAP).map((k) => (
              <button
                key={k}
                onMouseDown={() => clickPlay(k)}
                onTouchStart={() => clickPlay(k)}
                style={{ padding: "16px 18px", fontSize: 20, borderRadius: 12 }}
              >
                {k.toUpperCase()} <div style={{ fontSize: 12 }}>{NOTE_MAP[k]}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
