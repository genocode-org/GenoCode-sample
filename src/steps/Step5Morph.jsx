// Step 5: morph from one variant to the next.
//
// The code box and the sliders are left out here to keep the file short.
// New in this step:
// - morph(a, b, t) gives the gene values between creatures a and b: t = 0 is a, t = 1 is b,
//   and 0.5 is halfway. Going round the creature and its variants makes an endless loop.
// - A creature with the line `shuffle variants` (the Flower) asks for its variants in a random
//   order: `program.shuffled` is true. The loop then goes in rounds, each with every member once.

import { useEffect, useState } from "react";
import { check, morph } from "@genocode/core";
import CreatureCanvas from "../CreatureCanvas.jsx";
import { creatures } from "../creatures.js";

const SECONDS_EACH = 3; // how long it takes from one variant to the next

// Put a list in a random order.
function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// The members after `last`, as indexes into the list of members: the written order, going round.
function after(count, last) {
  const order = [];
  for (let i = 1; i < count; i++) order.push((last + i) % count);
  return order;
}

// One round of the loop: every member once, starting from the member after `last`. Shuffled, it's
// a random order that doesn't start with `last` again.
function round(count, last, shuffled) {
  if (!shuffled) return [...after(count, last), last];
  let order;
  do order = shuffle([...after(count, last), last]);
  while (order[0] === last);
  return order;
}

// The loop, starting from member `first`: this round and the next, and how far along it is.
function startLoop(count, first, shuffled) {
  const rest = after(count, first);
  const now = [first, ...(shuffled ? shuffle(rest) : rest)];
  return { order: [...now, ...round(count, now[count - 1], shuffled)], at: 0 };
}

// Move the loop on. At the end of a round, the next round starts and a new one is added after it.
function moveOn(loop, by, shuffled) {
  let { order, at } = loop;
  const count = order.length / 2;
  at += by;
  while (at >= count) {
    const next = order.slice(count);
    order = [...next, ...round(count, next[count - 1], shuffled)];
    at -= count;
  }
  return { order, at };
}

export default function Step5Morph() {
  const [name, setName] = useState(creatures[0].name);
  const [program, setProgram] = useState(() => check(creatures[0].code));
  const [playing, setPlaying] = useState(true);

  // The loop's members: the creature as written, then each of its variants.
  const members = [
    { name, values: new Map() },
    ...program.variants.map((v) => ({ name: v.name, values: v.values })),
  ];
  // With fewer than two variants there's no order to shuffle.
  const shuffled = program.shuffled && program.variants.length >= 2;
  const [loop, setLoop] = useState(() => startLoop(members.length, 0, shuffled));

  // While playing, move the position on a little for every frame the browser draws.
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = null; // when the frame before this one was drawn
    function step(now) {
      if (last !== null) {
        const seconds = (now - last) / 1000;
        setLoop((l) => moveOn(l, seconds / SECONDS_EACH, shuffled));
      }
      last = now;
      frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing, shuffled]);

  function chooseCreature(newName) {
    const chosen = check(creatures.find((c) => c.name === newName).code);
    setName(newName);
    setProgram(chosen);
    const count = chosen.variants.length + 1;
    setLoop(startLoop(count, 0, chosen.shuffled && count >= 3));
  }

  const from = members[loop.order[Math.floor(loop.at)]];
  const to = members[loop.order[Math.floor(loop.at) + 1]];
  const t = loop.at - Math.floor(loop.at);
  const genes = morph(
    { genes: program.genes, values: from.values },
    { genes: program.genes, values: to.values },
    t,
  ).values;

  return (
    <div className="columns">
      <div className="side">
        <select value={name} onChange={(e) => chooseCreature(e.target.value)}>
          {creatures.map((c) => (
            <option key={c.name}>{c.name}</option>
          ))}
        </select>
        <button onClick={() => setPlaying(!playing)}>{playing ? "Pause" : "Play"}</button>
        <p>
          {from.name} → {to.name} ({Math.round(t * 100)}%)
        </p>
        {shuffled && <p>The variants come in a random order.</p>}
        <div className="buttons">
          {members.map((m, i) => (
            <button key={m.name} onClick={() => setLoop(startLoop(members.length, i, shuffled))}>
              {m.name}
            </button>
          ))}
        </div>
      </div>
      <CreatureCanvas key={name} program={program} genes={genes} />
    </div>
  );
}
