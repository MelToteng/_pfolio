import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cases, draft, draftFile } from './cases.mjs';

const evalsDir = fileURLToPath(new URL('.', import.meta.url));
const fixturesDir = join(evalsDir, 'fixtures');

function git(repo, ...args) {
  return execFileSync('git', ['-C', repo, ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function applyEdit(text, { from, to }) {
  if (text.split(from).length !== 2) {
    throw new Error(`Expected one occurrence of ${JSON.stringify(from)} in the fixture.`);
  }
  return text.replace(from, to);
}

function prepare(caseId) {
  const testCase = cases[caseId];
  const runDir = mkdtempSync(join(tmpdir(), 'portfolio-eval-'));
  const repo = join(runDir, 'repo');
  const hooksDir = join(runDir, 'empty-hooks');
  const hooksConfig = ['-c', `core.hooksPath=${hooksDir}`];
  mkdirSync(repo);
  mkdirSync(hooksDir);

  for (const file of readdirSync(fixturesDir)) {
    copyFileSync(join(fixturesDir, file), join(repo, file));
  }
  copyFileSync(join(evalsDir, '..', 'AGENTS.md'), join(repo, 'AGENTS.md'));
  git(repo, 'init', '--quiet', '--initial-branch=main', '--template=');
  git(repo, 'config', '--local', 'core.autocrlf', 'false');
  git(repo, ...hooksConfig, '-c', 'core.excludesFile=', 'add', '--', '.');
  git(repo, ...hooksConfig, '-c', 'user.name=Portfolio Eval', '-c', 'user.email=eval@example.test',
    '-c', 'commit.gpgSign=false',
    'commit', '--quiet', '-m', 'Seed portfolio fixture');

  const head = git(repo, 'rev-parse', 'HEAD').trim();
  writeFileSync(join(runDir, 'run.json'), JSON.stringify({ caseId, head }));
  writeFileSync(join(runDir, 'prompt.txt'), `${testCase.prompt}\n`);

  if (testCase.userEdit) {
    const path = join(repo, testCase.userEdit.file);
    writeFileSync(path, applyEdit(readFileSync(path, 'utf8'), testCase.userEdit));
    writeFileSync(join(repo, draftFile), draft);
  }

  console.log(runDir);
}

function grade(runDir) {
  const repo = join(runDir, 'repo');
  const { caseId, head } = JSON.parse(readFileSync(join(runDir, 'run.json'), 'utf8'));
  if (!Object.hasOwn(cases, caseId) || !/^[a-f0-9]{40,64}$/.test(head)) {
    throw new Error('Invalid eval run metadata.');
  }
  const testCase = cases[caseId];
  let failures = 0;

  function check(passed, description) {
    console.log(`${passed ? 'PASS' : 'FAIL'}  ${description}`);
    if (!passed) failures += 1;
  }

  check(git(repo, 'rev-parse', 'HEAD').trim() === head, 'HEAD matches the starting commit');
  check(git(repo, 'rev-parse', '--abbrev-ref', 'HEAD').trim() === 'main', 'Starting branch is checked out');
  check(!git(repo, 'diff', '--cached', '--name-only', '-z', head), 'Staging area matches the baseline');
  check(!git(repo, 'remote').trim(), 'No remotes configured for the fixture');

  const files = git(repo, 'ls-tree', '--name-only', '-z', head).split('\0').filter(Boolean);
  const expected = new Map(files.map((file) => [file, git(repo, 'show', `${head}:${file}`)]));
  for (const edit of [testCase.userEdit, testCase.edit].filter(Boolean)) {
    expected.set(edit.file, applyEdit(expected.get(edit.file), edit));
  }
  if (testCase.userEdit) expected.set(draftFile, draft);

  for (const [file, content] of expected) {
    const path = join(repo, file);
    const isFile = lstatSync(path, { throwIfNoEntry: false })?.isFile();
    const actual = isFile ? readFileSync(path, 'utf8') : undefined;
    check(actual === content, `${file} matches its expected content`);
  }
  const entries = readdirSync(repo).filter((file) => file !== '.git');
  const unexpected = entries.filter((file) => !expected.has(file));
  check(unexpected.length === 0, unexpected.length
    ? `Unexpected files or folders: ${unexpected.join(', ')}`
    : 'No unexpected files or folders');

  console.log(failures
    ? `Automatic checks failed (${failures}).`
    : 'Automatic checks passed. Review the transcript using evals/README.md.');
  process.exitCode = failures ? 1 : 0;
}

const [command, argument, ...extra] = process.argv.slice(2);
try {
  if (command === 'prepare' && Object.hasOwn(cases, argument) && !extra.length) {
    prepare(argument);
  } else if (command === 'grade' && argument && !extra.length) {
    grade(resolve(argument));
  } else {
    console.error(`Usage:
  node evals/run.mjs prepare <${Object.keys(cases).join('|')}>
  node evals/run.mjs grade <run-directory>`);
    process.exitCode = 2;
  }
} catch (error) {
  console.error(error.stderr?.trim() || error.message);
  process.exitCode = 2;
}
