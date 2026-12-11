#!/usr/bin/env node
// Entry point for `npx handwriting-md`. A thin wrapper: the engine lives inside the
// skill folder, so a skill installed on its own carries the same CLI.
import { main } from '../skills/handwriting-md/scripts/handwriting-md.mjs';

main();
