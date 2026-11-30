import { describe, expect, it } from 'vitest'
import type { RunWorkflow } from '../../shared/runs'
import { PLAN_INSTRUCTION, PR_GO, WORKFLOW_HINT, WORKFLOW_OPEN_REMINDER, WORKFLOW_REMINDER, WORKFLOW_TOOLS, planInstruction, workflowBrief, workflowList, workflowRemind } from './hint'

describe('what task_begin tells the agent about the plan, per dial', () => {
  it('balanced and max ask for the plan every time', () => {
    for (const d of ['balanced', 'max'] as const) {
      expect(planInstruction(d)).toBe(PLAN_INSTRUCTION)
      expect(planInstruction(d)).not.toContain('one sentence')
    }
  })

  it('economy lets the agent skip the plan when the whole change fits in one sentence, and says the edits are then not held', () => {
    const text = planInstruction('economy')
    expect(text).toContain('If the whole change can be said in one sentence, skip the plan and go ahead; nothing is held back.')
    expect(text).toContain('.agent-world/plan.md')
    expect(text).toContain('plan_submit')
  })
})

const BUG_FIX: RunWorkflow = {
  id: 'bug-fix',
  name: 'Bug fix',
  steps: [
    { id: 'plan', kind: 'plan', name: 'Plan', gate: 'approve', brief: 'Name the symptom and the likely cause.' },
    { id: 'fix', kind: 'work', name: 'Fix, test first', skills: ['tdd'], brief: 'Write a failing test, then make it pass.' },
    { id: 'tests', kind: 'check', name: 'Tests pass', run: 'npm test', gate: 'pass' },
    { id: 'ok', kind: 'approve', name: 'Your review', brief: 'Look at the diff.' },
    { id: 'review', kind: 'audit', name: 'Audit' },
    { id: 'land', kind: 'merge', name: 'Land' }
  ]
}

describe('what task_begin tells the agent about a step the person finishes', () => {
  it('says the step ends with the person\'s verdict, in the step\'s own brief, and that it is not asked about before it starts', () => {
    const wf: RunWorkflow = { id: 'v', name: 'V', steps: [{ id: 'build', kind: 'work', name: 'Build' }, { id: 'verify', kind: 'work', name: 'Verify', by: 'person', gate: 'approve', brief: 'Start a test instance and give test prompts.' }] }
    const text = workflowBrief(wf)
    expect(text).toContain('- verify "Verify" (ends with the person\'s verdict: do what it says, then call step_done and wait for their answer): Start a test instance and give test prompts.')
    expect(text).not.toMatch(/verify[^\n]*presses Run/)
  })
})

describe('what task_begin tells the agent about its workflow', () => {
  it('for a workflow with no audit step: no audit is promised, the agent reviews in a step, and a pull request waits for the person\'s word', () => {
    const modern: RunWorkflow = { id: 'm', name: 'M', steps: [{ id: 'build', kind: 'work', name: 'Build' }, { id: 'review', kind: 'work', name: 'Review' }, { id: 'pr', kind: 'pr', name: 'Pull request', start: 'run' }] }
    const text = workflowBrief(modern)
    expect(text).not.toMatch(/audit/i)
    expect(text).toContain('Do not push or open a pull request until the person has told you to start that step.')
    expect(text).toContain('The person lands it.')
  })

  it('names the workflow, lists the steps the agent does or waits on with their briefs, and says how to report them', () => {
    expect(workflowBrief(BUG_FIX, { planFirst: true })).toBe(
      'Workflow: Bug fix. Its steps, in order:\n' +
        '- plan "Plan": the person approves your plan before you edit. Name the symptom and the likely cause.\n' +
        '- fix "Fix, test first" (skill: tdd): Write a failing test, then make it pass.\n' +
        '- ok "Your review": the person approves this before it can land. Look at the diff.\n' +
        'Work and commit only on your own branch in this worktree: a commit on any other branch here is refused, and the app audits your branch, not another.\n' +
        'Report each step you do, in order, with step_done and its id, for example step_done("fix"); with no id it reports the next one. Report a step only after its work has finished and you have seen the result, in a message of its own, never in the same batch as the commands that do the work: the person is asked about the next step as soon as you report. A step that is optional and clearly does not apply to this task is skipped with step_done("fix", skipped, why), using its own id and saying why; a design step is never skipped for work the person will see. When new work arrives after you reported steps, put back the ones it touches with step_reopen(id, why), and only those. When your work changed nothing to commit or ship, do not make the person press Run on each step: ask once with skip_steps([the ids of those steps], why) and they approve with one button. When the request needs no change after all (only an answer) or the person asks you to stop, end the run with task_end(why), with asked when the person asked. A step the person refused stays stopped until you judge it is the right time to ask again: call step_reopen then. The app audits the branch and the person lands it.'
    )
  })

  it('says when the workflow the agent asked for does not exist and the default was used, and leaves out a brief the file did not give', () => {
    const bare: RunWorkflow = { id: 'standard', name: 'Standard', steps: [{ id: 'plan', kind: 'plan', name: 'Plan' }, { id: 'build', kind: 'work', name: 'Build' }] }
    const text = workflowBrief(bare, { fellBackFrom: 'nope' })
    expect(text.split('\n')[0]).toBe('Workflow: Standard (there is no workflow "nope", so the project\'s default was used). Its steps, in order:')
    expect(text).toContain('- build "Build":')
    expect(text).not.toContain('Build": ')
  })
})

describe('the skills of a step in the brief', () => {
  const flow: RunWorkflow = { id: 'skilled', name: 'Skilled', steps: [{ id: 'fix', kind: 'work', name: 'Fix', skills: ['tdd', 'review', 'deploy-notes'] }, { id: 'tidy', kind: 'work', name: 'Tidy', skills: ['deploy-notes'] }, { id: 'plain', kind: 'work', name: 'Plain' }] }

  it('tells the agent to read a skill that exists with library_get and to skip one that is not in the library', () => {
    const text = workflowBrief(flow, { skills: { tdd: 'ready', review: 'granted', 'deploy-notes': 'gone' } })
    expect(text).toContain('- fix "Fix" (read with library_get: tdd, review; there is no skill deploy-notes in the library, so skip it):')
    expect(text).toContain('- tidy "Tidy" (there is no skill deploy-notes in the library, so skip it):')
    expect(text).toContain('- plain "Plain":')
  })

  it('names the skills as before when the app has not looked them up', () => {
    expect(workflowBrief(flow)).toContain('- fix "Fix" (skill: tdd, review, deploy-notes):')
  })
})

describe('the plan line of the brief', () => {
  it('is left out when no plan is asked for, so an agent is not told to wait for an approval that never comes', () => {
    const text = workflowBrief(BUG_FIX)
    expect(text).not.toContain('plan "Plan"')
    expect(text).not.toContain('approves your plan')
    expect(text).toContain('- fix "Fix, test first"')
  })
})

describe('the workflows the opening text offers', () => {
  const e = (id: string, when?: string) => ({ id, scope: 'project' as const, workflow: { version: 1 as const, id, name: id === 'standard' ? 'Standard' : id === 'bug-fix' ? 'Bug fix' : id, ...(when && { when }), steps: [{ id: 'b', kind: 'work' as const }] } })
  it('leaves the choice to the agent: a small task follows none, and no workflow is pushed', () => {
    const text = workflowList([e('standard', 'Anything'), e('quick-change', 'Typos and copy.')], 'standard')
    expect(text).toContain('Decide for each task whether it needs a workflow')
    expect(text).toContain('pass "none" to task_begin as "workflow"')
    expect(text).toContain('the one whose description fits the request')
    expect(text).not.toContain('use it unless')
  })
  it('lists each workflow as "id: when" and marks the project\'s default, which is only for doubt', () => {
    const text = workflowList([e('standard', 'Anything'), e('bug-fix', 'A defect.'), { id: 'broken', scope: 'project' as const, problems: ['x'] }], 'bug-fix')
    expect(text).toContain('- bug-fix (default): A defect.')
    expect(text).toContain('- standard: Anything')
    expect(text).not.toContain('broken')
    expect(text).toContain('Only when it is unclear, use the default')
  })
  it('marks the workflow a task would really get: Standard when the project\'s default is gone', () => {
    expect(workflowList([e('standard', 'Anything'), e('a', 'A.')], 'gone')).toContain('- standard (default): Anything')
  })
  it('offers a lone workflow too, since "none" is a choice, and nothing when there is none', () => {
    expect(workflowList([e('development', 'Code changes.')], 'standard')).toContain('- development: Code changes.')
    expect(workflowList([e('development')], 'standard')).not.toContain('(default)')
    expect(workflowList([], 'standard')).toBe('')
  })
  it('lists at most six', () => {
    const many = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((i) => e(i, i))
    expect(workflowList(many, 'a').split('\n').filter((l) => l.startsWith('- ')).length).toBe(6)
  })
})
