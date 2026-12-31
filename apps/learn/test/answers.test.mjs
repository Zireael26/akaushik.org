/**
 * What a reader wrote survives every button on the answer form.
 *
 * Runs the real AnswerForm, the real server actions and the real SQL against
 * an in-memory SQLite built from the committed migration. Only the edges are
 * stand-ins: React's hooks, the signed-in reader, the compiled course and
 * Next's cache. Each "tab" is one mounted form; as in the app, its `saved`
 * prop is read again after every action.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const APP = new URL('../', import.meta.url);

let store;
let failReads = false;
let form;
globalThis.learnTest = {
  env: () => ({ LEARN_DB: store }),
  useState(initial) {
    const { slots } = form;
    const index = form.cursor++;
    if (!(index in slots)) slots[index] = initial;
    return [slots[index], (value) => (slots[index] = value)];
  },
  useTransition() {
    const { running } = form;
    return [false, (work) => running.push(work())];
  },
};

const SESSION = `export const learnEnv = globalThis.learnTest.env;
  export const requireReader = async () => ({ accountId: 'reader' });`;
const STUBS = {
  'server-only': 'export {};',
  'next/cache': 'export const revalidatePath = () => {};',
  react: 'export const { useState, useTransition } = globalThis.learnTest;',
  'react/jsx-runtime':
    'export const jsx = (type, props) => ({ type, props }); export const jsxs = jsx;',
  '@/lib/session': SESSION,
  './session': SESSION,
  '@/lib/course': `export const lessons = [{ number: 1 }];
    export const LESSON_SLUGS = new Set(); export const MODULE_NUMBERS = new Set([1]);`,
};

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (Object.hasOwn(STUBS, specifier)) {
      const url = `data:text/javascript,${encodeURIComponent(STUBS[specifier])}`;
      return { url, shortCircuit: true };
    }
    if (specifier.startsWith('@/')) {
      const base = new URL(specifier.slice(2), APP).href;
      const extension = ['.ts', '.tsx'].find((end) => existsSync(new URL(base + end)));
      return { url: base + extension, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (!/\.tsx?$/.test(url)) return nextLoad(url, context);
    const { outputText } = ts.transpileModule(readFileSync(fileURLToPath(url), 'utf8'), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    });
    return { format: 'module', source: outputText, shortCircuit: true };
  },
});

const { AnswerForm } = await import('../components/course/AnswerForm.tsx');
const actions = await import('../app/actions.ts');
const { readProgress } = await import('../lib/progress.ts');

const KINDS = {
  assignment: { rows: 'assignments', save: actions.saveAssignmentAction },
  assessment: { rows: 'assessments', save: actions.saveAssessmentAction },
};

function freshDatabase() {
  const sql = new DatabaseSync(':memory:');
  sql.exec(readFileSync(new URL('migrations/learn/0001_progress.sql', APP), 'utf8'));
  failReads = false;
  store = {
    prepare: (query) => ({
      bind(...values) {
        const params = Object.fromEntries(values.map((value, index) => [index + 1, value]));
        return {
          run: async () => sql.prepare(query).run(params),
          all: async () => {
            if (failReads) throw new Error('synthetic read failure');
            return { results: sql.prepare(query).all(params) };
          },
        };
      },
    }),
  };
}

async function stored(kind) {
  return (await readProgress('reader'))[KINDS[kind].rows][1] ?? null;
}

function* elements(node) {
  if (Array.isArray(node)) for (const child of node) yield* elements(child);
  else if (node?.props) {
    yield node;
    yield* elements(node.props.children);
  }
}

/** Form submission sends every line break as CRLF. */
function transported(formData) {
  const sent = new FormData();
  for (const [name, value] of formData) sent.set(name, value.replace(/\r?\n/g, '\r\n'));
  return sent;
}

async function openTab(kind) {
  const tab = { slots: [], running: [], cursor: 0 };
  let saved = await stored(kind);
  const action = (formData) => KINDS[kind].save(transported(formData));
  const find = (match) => {
    tab.cursor = 0;
    form = tab;
    const props = { kind, keyValue: 1, prompt: 'Prompt', answer: 'Worked', saved, action };
    return [...elements(AnswerForm(props))].find(match);
  };
  const textarea = () => find(({ type }) => type === 'textarea');
  return {
    text: () => textarea().props.value,
    status: () => find(({ props }) => props.role === 'status')?.props.children,
    limit: () => find(({ props }) => props.id === textarea().props['aria-describedby']).props.children,
    type: (value) => textarea().props.onChange({ target: { value } }),
    async press(label) {
      const button = find(({ type, props }) => type === 'button' && props.children === label);
      assert.ok(button && !button.props.disabled, `"${label}" is not available`);
      button.props.onClick();
      await Promise.all(tab.running.splice(0));
      saved = await stored(kind);
    },
  };
}

async function write(kind, text) {
  const tab = await openTab(kind);
  tab.type(text);
  await tab.press('Save answer');
  assert.equal((await stored(kind)).response, text);
}

for (const kind of Object.keys(KINDS)) {
  test(`${kind}: Reveal and a grade in a stale tab keep the answer saved in another`, async () => {
    freshDatabase();
    const stale = await openTab(kind);
    await write(kind, 'my prior answer');

    await stale.press('Reveal worked answer');
    assert.equal((await stored(kind)).response, 'my prior answer');
    assert.equal((await stored(kind)).revealed, true);

    await stale.press('Partly');
    assert.equal((await stored(kind)).response, 'my prior answer');
    assert.equal((await stored(kind)).selfGrade, 'partial');
  });

  test(`${kind}: Reveal keeps the answer when the page could not read it`, async () => {
    freshDatabase();
    await write(kind, 'my prior answer');
    failReads = true;
    const tab = await openTab(kind);
    failReads = false;
    assert.equal(tab.text(), '');

    await tab.press('Reveal worked answer');
    assert.equal((await stored(kind)).response, 'my prior answer');
  });

  test(`${kind}: edits are still stored, by Reveal and when cleared on purpose`, async () => {
    freshDatabase();
    const tab = await openTab(kind);
    tab.type('first draft');
    await tab.press('Reveal worked answer');
    assert.equal((await stored(kind)).response, 'first draft');

    tab.type('');
    await tab.press('Save answer');
    assert.equal((await stored(kind)).response, '');
  });

  test(`${kind}: an answer over the limit is refused, not cut`, async () => {
    freshDatabase();
    await write(kind, 'my prior answer');

    const tab = await openTab(kind);
    tab.type('x'.repeat(20_001));
    await tab.press('Save answer');
    assert.ok((await stored(kind)).response === 'my prior answer', 'the earlier answer is untouched');
    assert.equal(tab.status(), 'Not saved. This answer has 20,001 characters and the limit is 20,000.');
    assert.equal(tab.limit(), '20,001 of 20,000 characters. Shorten it to save.');
    assert.equal(tab.text().length, 20_001, 'the draft stays editable');
  });

  test(`${kind}: a full-length answer with line breaks is stored whole`, async () => {
    freshDatabase();
    const longest = `${'line\n'.repeat(3_999)}lines`;
    assert.equal(longest.length, 20_000);

    const tab = await openTab(kind);
    tab.type(longest);
    await tab.press('Save answer');
    assert.equal(tab.status(), 'Saved');
    assert.ok((await stored(kind)).response === longest, 'nothing is cut or added');
  });
}
