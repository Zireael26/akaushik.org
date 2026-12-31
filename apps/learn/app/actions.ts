'use server';

import { revalidatePath } from 'next/cache';
import { requireReader } from '@/lib/session';
import {
  saveAssessmentAnswer,
  saveAssignmentAnswer,
  setLessonStatus,
  SELF_GRADES,
  type LessonStatus,
  type SelfGrade,
} from '@/lib/progress';
import { LESSON_SLUGS, MODULE_NUMBERS, lessons } from '@/lib/course';
import { MAX_ANSWER_CHARS, normalizeAnswer } from '@/lib/answer';

export interface ActionResult {
  ok: boolean;
  error?: string;
}

const LESSON_NUMBERS = new Set(lessons.map((lesson) => lesson.number));

/**
 * Server actions are a public endpoint, so each one re-resolves the reader and
 * validates its arguments against the compiled course rather than trusting the
 * form that called it. `requireReader` redirects an unauthenticated caller.
 */

function grade(value: unknown): SelfGrade | null {
  return SELF_GRADES.includes(value as SelfGrade) ? (value as SelfGrade) : null;
}

/** The submitted answer, or null when the form left it out because it was not edited. */
function answer(formData: FormData): string | null {
  const value = formData.get('response');
  return typeof value === 'string' ? normalizeAnswer(value) : null;
}

/** Refuses an answer that does not fit, before anything is written. */
function tooLong(response: string | null): ActionResult | null {
  if (response === null || response.length <= MAX_ANSWER_CHARS) return null;
  const length = response.length.toLocaleString('en-US');
  const limit = MAX_ANSWER_CHARS.toLocaleString('en-US');
  return {
    ok: false,
    error: `Not saved. This answer has ${length} characters and the limit is ${limit}.`,
  };
}

export async function setLessonStatusAction(slug: string, status: LessonStatus | null): Promise<ActionResult> {
  const reader = await requireReader();
  if (!LESSON_SLUGS.has(slug)) return { ok: false, error: 'Unknown lesson' };
  if (status !== null && status !== 'reading' && status !== 'done') {
    return { ok: false, error: 'Unknown status' };
  }

  await setLessonStatus(reader.accountId, slug, status);
  revalidatePath('/lesson/[slug]', 'page');
  revalidatePath('/contents');
  return { ok: true };
}

export async function saveAssignmentAction(formData: FormData): Promise<ActionResult> {
  const reader = await requireReader();
  const lessonNumber = Number(formData.get('lessonNumber'));
  if (!LESSON_NUMBERS.has(lessonNumber)) return { ok: false, error: 'Unknown lesson' };
  const response = answer(formData);
  const refused = tooLong(response);
  if (refused) return refused;

  await saveAssignmentAnswer(reader.accountId, lessonNumber, {
    response,
    revealed: formData.get('revealed') === 'true',
    selfGrade: grade(formData.get('selfGrade')),
  });

  revalidatePath('/lesson/[slug]', 'page');
  return { ok: true };
}

export async function saveAssessmentAction(formData: FormData): Promise<ActionResult> {
  const reader = await requireReader();
  const moduleNumber = Number(formData.get('moduleNumber'));
  if (!MODULE_NUMBERS.has(moduleNumber)) return { ok: false, error: 'Unknown module' };
  const response = answer(formData);
  const refused = tooLong(response);
  if (refused) return refused;

  await saveAssessmentAnswer(reader.accountId, moduleNumber, {
    response,
    revealed: formData.get('revealed') === 'true',
    selfGrade: grade(formData.get('selfGrade')),
  });

  revalidatePath('/module/[number]', 'page');
  revalidatePath('/contents');
  return { ok: true };
}
