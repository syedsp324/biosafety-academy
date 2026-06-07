import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parse } from 'csv-parse/sync';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let pathogenIndex = null;

export function loadPathogens() {
  if (pathogenIndex) return pathogenIndex;
  try {
    const csvPath = path.join(__dirname, '../../data/pathogens.csv');
    const raw = fs.readFileSync(csvPath, 'utf-8');
    pathogenIndex = parse(raw, { columns: true, cast: true });
    return pathogenIndex;
  } catch (error) {
    console.error('Error loading pathogens.csv:', error.message);
    pathogenIndex = [];
    return [];
  }
}

export function searchPathogens({ query, bsl, select_agent, bioterrorism_category, limit = 20 }) {
  if (!pathogenIndex) loadPathogens();
  let results = pathogenIndex;

  if (query) {
    const q = query.toLowerCase();
    results = results.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.genus && p.genus.toLowerCase().includes(q)) ||
      (p.family && p.family.toLowerCase().includes(q))
    );
  }

  if (bsl) {
    results = results.filter(p => p.bsl_level === parseInt(bsl));
  }

  if (select_agent !== undefined) {
    const isSelect = select_agent === 'true' || select_agent === true;
    results = results.filter(p => !!p.select_agent === isSelect);
  }

  if (bioterrorism_category && bioterrorism_category !== 'None') {
    results = results.filter(p => p.bioterrorism_category === bioterrorism_category);
  }

  return results.slice(0, limit);
}

export function getPathogen(name) {
  if (!pathogenIndex) loadPathogens();
  return pathogenIndex.find(p => p.name.toLowerCase() === name.toLowerCase());
}
