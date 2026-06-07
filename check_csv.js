import fs from 'fs';

function parseCSVLine(line) {
  const result = [];
  let inQuotes = false;
  let currentValue = '';
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(currentValue.trim());
      currentValue = '';
    } else {
      currentValue += char;
    }
  }
  result.push(currentValue.trim());
  return result;
}

try {
  const csvPath = './data/pathogens.csv';
  const content = fs.readFileSync(csvPath, 'utf8');
  const lines = content.split(/\r?\n/);
  
  const header = parseCSVLine(lines[0]);
  const expectedColsCount = header.length;
  console.log(`CSV Header has ${expectedColsCount} columns.`);

  let errorCount = 0;
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    
    const cols = parseCSVLine(line);
    if (cols.length !== expectedColsCount) {
      console.log(`Line ${i + 1} has mismatch: expected ${expectedColsCount}, got ${cols.length}`);
      console.log(`Content: ${line}`);
      errorCount++;
    }
  }
  
  if (errorCount === 0) {
    console.log('No formatting or column mismatch errors found in CSV lines!');
  } else {
    console.log(`Found ${errorCount} line(s) with errors.`);
  }
} catch (error) {
  console.error('Error:', error);
}
