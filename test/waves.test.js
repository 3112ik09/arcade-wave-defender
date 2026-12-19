import test from "node:test";
import assert from "node:assert/strict";
import { spawnWave } from "../src/waves.js";

test("spawnWave includes high-value diver enemies", () => {
  const enemies = spawnWave(1);
  const divers = enemies.filter((e) => e.type === "diver");
  assert.ok(divers.length >= 3);
  assert.equal(divers[0].points, 25);
});
