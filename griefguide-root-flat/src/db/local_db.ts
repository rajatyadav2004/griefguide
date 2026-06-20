import { supabase } from './supabase_client';
import { Task, LetterTemplate, Plan, PlanTask, GeneratedLetter } from '../types';
import { SEED_TASKS, SEED_TEMPLATES } from './seed_data';

export interface DbSchema {
  tasks: Task[];
  letter_templates: LetterTemplate[];
  plans: Plan[];
  plan_tasks: PlanTask[];
  generated_letters: GeneratedLetter[];
}

// Seed tasks and templates into Supabase if empty (runs once)
async function seedIfEmpty() {
  const { count } = await supabase.from('tasks').select('*', { count: 'exact', head: true });
  if (count === 0) {
    await supabase.from('tasks').insert(SEED_TASKS);
    await supabase.from('letter_templates').insert(SEED_TEMPLATES);

    // Seed demo plan
    const demoPlanId = 'demo-plan-uuid-0000-0000-000000000001';
    const demoSessionId = 'demo-session-0000-0000-000000000001';
    const demoProfile = {
      state: 'Karnataka',
      banks: ['SBI', 'HDFC'],
      was_employed: true,
      employer_name: 'Infosys Limited',
      has_epf: true,
      has_pension: false,
      has_group_insurance: true,
      has_lic: true,
      lic_policy_known: true,
      has_property: true,
      has_rental_property: false,
      has_vehicle: false,
      reminder_email: null
    };

    await supabase.from('plans').insert({
      id: demoPlanId,
      session_id: demoSessionId,
      deceased_name: 'Rajesh Kumar',
      date_of_death: '2026-06-12',
      state_of_residence: 'Karnataka',
      profile: demoProfile,
      summary_text: "Your personalized 90-day estate administration plan for Rajesh Kumar covers 34 crucial milestones in Karnataka. Let's start with bank claim intimations.",
      created_at: new Date().toISOString()
    });

    const filteredTasksArr = SEED_TASKS.filter(task => {
      const requires = task.conditions.requires || [];
      if (requires.length === 0) {
        if (task.slug.startsWith('notify-')) {
          if (task.slug === 'notify-sbi-branch' && !demoProfile.banks.includes('SBI')) return false;
          if (task.slug === 'notify-hdfc-branch' && !demoProfile.banks.includes('HDFC')) return false;
          if (task.slug === 'notify-icici-branch') return false;
          if (task.slug === 'notify-pnb-branch') return false;
          if (task.slug === 'notify-other-bank') return false;
        }
        if (task.slug.startsWith('property-mutation-')) {
          return task.slug === 'property-mutation-karnataka';
        }
        return true;
      }
      return requires.every(flag => (demoProfile as any)[flag] === true);
    });

    const demoPlanTasks: any[] = filteredTasksArr.map(task => {
      const deathDate = new Date('2026-06-12');
      const dueDate = new Date(deathDate.getTime() + task.priority_week * 7 * 24 * 60 * 60 * 1000);
      return {
        id: `pt-uuid-${task.slug}`,
        plan_id: demoPlanId,
        task_slug: task.slug,
        assigned_week: task.priority_week,
        due_date: dueDate.toISOString().split('T')[0],
        status: task.slug === 'register-death-cert' ? 'done' : 'pending',
        notes: null,
        completed_at: task.slug === 'register-death-cert' ? new Date().toISOString() : null
      };
    });

    await supabase.from('plan_tasks').insert(demoPlanTasks);
  }
}

// Initialize seed on first load
seedIfEmpty().catch(console.error);

export async function getDb(): Promise<DbSchema> {
  const [tasks, letter_templates, plans, plan_tasks, generated_letters] = await Promise.all([
    supabase.from('tasks').select('*').then(r => r.data || []),
    supabase.from('letter_templates').select('*').then(r => r.data || []),
    supabase.from('plans').select('*').then(r => r.data || []),
    supabase.from('plan_tasks').select('*').then(r => r.data || []),
    supabase.from('generated_letters').select('*').then(r => r.data || []),
  ]);

  return {
    tasks: tasks as Task[],
    letter_templates: letter_templates as LetterTemplate[],
    plans: plans as Plan[],
    plan_tasks: plan_tasks as PlanTask[],
    generated_letters: generated_letters as GeneratedLetter[]
  };
}

export async function saveDb(db: Partial<DbSchema> & { _ops?: SaveOperation[] }): Promise<void> {
  if (db._ops) {
    for (const op of db._ops) {
      await executeOp(op);
    }
  }
}

export interface SaveOperation {
  type: 'upsert' | 'delete' | 'update';
  table: string;
  data?: any;
  match?: Record<string, any>;
}

async function executeOp(op: SaveOperation) {
  if (op.type === 'upsert') {
    await supabase.from(op.table).upsert(op.data);
  } else if (op.type === 'delete') {
    let q = supabase.from(op.table).delete();
    if (op.match) {
      Object.entries(op.match).forEach(([k, v]) => { q = (q as any).eq(k, v); });
    }
    await q;
  } else if (op.type === 'update') {
    let q = supabase.from(op.table).update(op.data);
    if (op.match) {
      Object.entries(op.match).forEach(([k, v]) => { q = (q as any).eq(k, v); });
    }
    await q;
  }
}
