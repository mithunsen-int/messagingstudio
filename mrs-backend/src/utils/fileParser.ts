import fs from 'fs';
import csvParser from 'csv-parser';
import * as XLSX from 'xlsx';
import { exit } from 'process';

export async function processCsv(filePath: string): Promise<string[]> {
  const numbers: string[] = [];

  return new Promise((resolve, reject) => {
    fs.createReadStream(filePath)
      .pipe(csvParser())
      .on('data', (row) => {
        Object.values(row).forEach((value) => {
          if (typeof value === 'string') {
            value.split(/[\s,]+/).forEach((v) => numbers.push(v));
          }
        });
      })
      .on('end', () => resolve(numbers))
      .on('error', reject);
  });
}

export async function processXlsx(filePath: string): Promise<string[]> {
  const workbook = XLSX.readFile(filePath);
  const numbers: string[] = [];

  workbook.SheetNames.forEach((sheetName) => {
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
    data.forEach((row: any) => {
      row.forEach((cell: any) => {
        if (typeof cell === 'string' || typeof cell === 'number') {
          const cellStr = String(cell);
          cellStr.split(/[\s,]+/).forEach((v) => numbers.push(v));
        }
      });
    });
  });

  return numbers;
}

export async function processTxt(filePath: string): Promise<string[]> {
  const content = fs.readFileSync(filePath, 'utf-8');
  return content.split(/[\n,]+/).map((line) => line.trim());
} 