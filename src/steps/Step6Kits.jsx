// Step 6: kits.
//
// A kit holds parts that many creatures can share. Here the Garden kit (src/kits/Garden.genie)
// has a leaf, and the Sprout and the Clover both grow it. A creature takes a kit with a line
// such as `use Garden`.
// New in this step:
// - check() is given a `kits` function, which gives the text of the kit with a name. Here there
//   is one kit, kept in a box you can change. Change the leaf, and both creatures change.
// - The kit's genes become the creature's, with the kit's name in front: Garden.leaf.size.
//   Each creature has its own values for them: the Clover's leaves are bigger. They get a
//   control like any other gene, and go to build() the same way.

import { useState } from "react";
import { check, formatDiagnostic, formatValue } from "@genocode/core";
import CreatureCanvas from "../CreatureCanvas.jsx";
import GeneControl from "../GeneControl.jsx";
import { kitCreatures, kits } from "../creatures.js";

export default function Step6Kits() {
  const [name, setName] = useState(kitCreatures[0].name);
  const [code, setCode] = useState(kitCreatures[0].code);
  const [kitCode, setKitCode] = useState(kits.Garden);
  const [program, setProgram] = useState(() => checkWithKit(kitCreatures[0].code, kits.Garden));
  const [problems, setProblems] = useState([]);
  const [genes, setGenes] = useState(new Map());

  // Check the creature with the kit, and show it if there are no mistakes.
  function checkWithKit(text, kitText) {
    return check(text, { kits: (kit) => (kit === "Garden" ? kitText : undefined) });
  }

  function update(text, kitText) {
    setCode(text);
    setKitCode(kitText);
    const checked = checkWithKit(text, kitText);
    setProblems(checked.diagnostics.map((d) => formatDiagnostic(d, checked.lines, "code")));
    if (checked.ok) setProgram(checked);
  }

  function chooseCreature(newName) {
    setName(newName);
    setGenes(new Map());
    update(kitCreatures.find((c) => c.name === newName).code, kitCode);
  }

  function changeGene(gene, value) {
    setGenes((old) => new Map(old).set(gene.fullName, value));
  }

  return (
    <div className="columns">
      <div className="side">
        <select value={name} onChange={(e) => chooseCreature(e.target.value)}>
          {kitCreatures.map((c) => (
            <option key={c.name}>{c.name}</option>
          ))}
        </select>
        <textarea value={code} onChange={(e) => update(e.target.value, kitCode)} spellCheck={false} />
        <span>The Garden kit, which both creatures use:</span>
        <textarea value={kitCode} onChange={(e) => update(code, e.target.value)} spellCheck={false} />
        {problems.slice(0, 5).map((p) => (
          <p key={p} className="problem">
            {p}
          </p>
        ))}
      </div>
      <CreatureCanvas key={name} program={program} genes={genes} />
      <div className="side">
        <div className="genes wide">
          {program.genes.map((g) => (
            <label key={g.fullName} title={g.description}>
              <span>{g.fullName}</span>
              <GeneControl gene={g} startValue={g.value} onChange={changeGene} />
              <span>{g.kind === "number" && formatValue(genes.get(g.fullName) ?? g.value)}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
