// Step 7: dance to music.
//
// New in this step:
// - MusicPlayer, from the package @genocode/music, plays a song file or listens to the
//   microphone, and turns the sound into numbers: how loud the bass is, when a drum hits, where
//   the beat is, which note is playing, and more.
// - player.inputs() gives those numbers as they are now: { beat, music }. Given to build() with
//   the time, they're what the creature reads as `beat` and `music.bass`, `music.hit`,
//   `music.note` (see src/creatures/Pulse.genie). With no music playing they're all 0.
// - The creature is built again for every frame, as in CreatureCanvas.jsx, with the music too.
// - The numbers aren't only for creatures: the list beside the creature shows a few of them, and
//   you could move anything on a page with them.

import { useEffect, useRef, useState } from "react";
import { check, build, buildBackground } from "@genocode/core";
import { CreatureView } from "@genocode/render";
import { MusicPlayer } from "@genocode/music";
import { musicCreature } from "../creatures.js";

const program = check(musicCreature.code);

// A few of the numbers, to show beside the creature.
const SHOWN = ["bass", "mid", "high", "hit", "note"];

export default function Step7Music() {
  const canvasRef = useRef(null);
  const [player] = useState(() => new MusicPlayer());
  const [playing, setPlaying] = useState(""); // what's playing: a file's name or "Microphone"
  const [problem, setProblem] = useState("");
  const [numbers, setNumbers] = useState(null);

  // Draw the creature with the music, every frame.
  useEffect(() => {
    const view = new CreatureView(canvasRef.current);
    let framed = false; // whether the camera has framed the creature yet
    let frame = 0;

    function draw() {
      const { beat, music } = player.inputs();
      const options = { inputs: { time: performance.now() / 1000, beat, music } };
      const built = build(program, options);
      view.setCreature(built.shapes, framed, built.focus);
      view.setBackground(buildBackground(program, options).fill);
      framed = true;
      frame = requestAnimationFrame(draw);
    }

    draw();
    return () => {
      cancelAnimationFrame(frame);
      view.dispose();
    };
  }, [player]);

  // Show some of the numbers a few times a second, and stop the music when the step goes away.
  useEffect(() => {
    const timer = setInterval(() => {
      setNumbers({ ...player.inputs(), tempo: player.tempo });
    }, 250);
    return () => {
      clearInterval(timer);
      player.stop();
    };
  }, [player]);

  // Browsers only play sound after a click, so the music starts from these.
  async function start(how, name) {
    setProblem("");
    try {
      await how();
      setPlaying(name);
    } catch (e) {
      setPlaying("");
      setProblem(`Couldn't start the music: ${e.message}`);
    }
  }

  function playFile(e) {
    const file = e.target.files[0];
    if (file) start(() => player.playFile(file), file.name);
  }

  function stop() {
    player.stop();
    setPlaying("");
  }

  return (
    <div className="columns">
      <div className="side">
        <label className="file">
          Play a song from your computer
          <input type="file" accept="audio/*" onChange={playFile} />
        </label>
        <button onClick={() => start(() => player.listen(), "Microphone")}>
          Listen to the microphone
        </button>
        <button onClick={stop} disabled={!playing}>
          Stop
        </button>
        <p>{playing ? `Playing: ${playing}` : "No music: the creature rests."}</p>
        {problem && <p className="problem">{problem}</p>}
        {numbers && (
          <table className="numbers">
            <tbody>
              <tr>
                <td>beat</td>
                <td>{numbers.beat.toFixed(2)}</td>
              </tr>
              {SHOWN.map((name) => (
                <tr key={name}>
                  <td>music.{name}</td>
                  <td>{numbers.music[name].toFixed(name === "note" ? 0 : 2)}</td>
                </tr>
              ))}
              <tr>
                <td>beats a minute</td>
                <td>{numbers.tempo ? Math.round(numbers.tempo) : "–"}</td>
              </tr>
            </tbody>
          </table>
        )}
      </div>
      <canvas ref={canvasRef} className="stage" />
    </div>
  );
}
