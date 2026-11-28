import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeGoogleSheetCsvUrl,
  parseCsvRows,
  parseCurriculumFromCsv,
} from './csv';

test('normalizeGoogleSheetCsvUrl converts standard sheet links to export CSV URLs', () => {
  assert.equal(
    normalizeGoogleSheetCsvUrl(
      'https://docs.google.com/spreadsheets/d/1AbCDefGhiJK/edit#gid=12345',
    ),
    'https://docs.google.com/spreadsheets/d/1AbCDefGhiJK/export?format=csv&gid=12345',
  );

  assert.equal(
    normalizeGoogleSheetCsvUrl(
      'https://docs.google.com/spreadsheets/d/e/2PACX-1vTest/pub?output=csv',
    ),
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vTest/pub?output=csv',
  );

  assert.throws(() => normalizeGoogleSheetCsvUrl(''), /Enter a Google Sheet/);
  assert.throws(() => normalizeGoogleSheetCsvUrl('not-a-url'), /Invalid URL/);
});

test('parseCsvRows handles quoted fields, escaped quotes, and commas', () => {
  const raw =
    'Category,Subcategory,Item,Description\n' +
    'Tech,Scale Patterns,"Contrary Motion","Playing scale ""both hands"", outward"\n' +
    'Improv,Voicings,Shell Voicings,"3rd and 7th in left hand"';

  const rows = parseCsvRows(raw);
  assert.equal(rows.length, 3);
  assert.equal(rows[1][3], 'Playing scale "both hands", outward');
});

test('parseCurriculumFromCsv builds structured CurriculumData across categories', () => {
  const csv = [
    'Category,Subcategory,Item,Description',
    'Tech,Scale Patterns,Linear,Stepwise scale',
    'Rep,Tune Learning Steps,Melody,Single-note melody',
    'Improv,ii-V-I Vocabulary,Guide Tones,Target 3rds and 7ths',
  ].join('\n');

  const curriculum = parseCurriculumFromCsv(csv);
  assert.equal(curriculum.Tech.length, 1);
  assert.equal(curriculum.Tech[0].items[0].title, 'Linear');
  assert.equal(curriculum.Rep.length, 1);
  assert.equal(curriculum.Improv.length, 1);
  assert.equal(curriculum.Improv[0].name, 'ii-V-I Vocabulary');
});

test('parseCurriculumFromCsv parses master database format with Tier and Example column', () => {
  const csv = [
    'Tier,Category,Type,Lesson Item,Description,Example',
    'Technique,Key,Anchor,C,Tonal center,Major: RH 1-2-3',
    'Repertoire,Repertoire,Anchor,Amazing Grace,Performance piece,Standard lead sheet',
  ].join('\n');

  const curriculum = parseCurriculumFromCsv(csv);
  assert.equal(curriculum.Tech.length, 1);
  assert.equal(curriculum.Tech[0].name, 'Key');
  assert.equal(curriculum.Tech[0].items[0].title, 'C');
  assert.ok(curriculum.Tech[0].items[0].description.includes('Example: Major: RH 1-2-3'));
  assert.equal(curriculum.Rep.length, 1);
  assert.equal(curriculum.Rep[0].items[0].title, 'Amazing Grace');
});

test('parseCurriculumFromCsv rejects missing required headers', () => {
  assert.throws(
    () => parseCurriculumFromCsv('Foo,Bar\n1,2'),
    /CSV headers must include/,
  );
});
