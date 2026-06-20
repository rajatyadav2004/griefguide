import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { supabase } from './src/db/supabase_client';
import { SEED_TASKS, SEED_TEMPLATES } from './src/db/seed_data';
import { Task, Plan, PlanTask, Profile } from './src/types';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

const apiKey = process.env.GEMINI_API_KEY || '';
const hasApiKey = apiKey && apiKey !== 'MY_GEMINI_API_KEY';

const ai = hasApiKey
  ? new GoogleGenAI({ apiKey })
  : null;

const DISCOM_MAP: Record<string, string> = {
  "Maharashtra": "MSEDCL / Tata Power / Adani Electricity",
  "Karnataka": "BESCOM (Bangalore) / GESCOM / HESCOM",
  "Delhi": "BSES Yamuna / BSES Rajdhani / Tata Power Delhi",
  "Tamil Nadu": "TNEB / TANGEDCO",
  "Andhra Pradesh": "APEPDCL / APSPDCL",
  "Telangana": "TGSPDCL / TGNPDCL",
  "Gujarat": "DGVCL / MGVCL / PGVCL / UGVCL",
  "Rajasthan": "JVVNL / AVVNL / JDVVNL",
  "Uttar Pradesh": "UPPCL / Lucknow Electric Supply",
  "West Bengal": "WBSEDCL / CESC",
  "default": "your local electricity distribution company"
};

// Seed Supabase on startup if empty
async function seedIfEmpty() {
  const { count } = await supabase.from('tasks').select('*', { count: 'exact', head: true });
  if ((count ?? 0) === 0) {
    await supabase.from('tasks').insert(SEED_TASKS);
    await supabase.from('letter_templates').insert(SEED_TEMPLATES);

    const demoPlanId = 'demo-plan-uuid-0000-0000-000000000001';
    const demoProfile = {
      state: 'Karnataka', banks: ['SBI', 'HDFC'], was_employed: true,
      employer_name: 'Infosys Limited', has_epf: true, has_pension: false,
      has_group_insurance: true, has_lic: true, lic_policy_known: true,
      has_property: true, has_rental_property: false, has_vehicle: false, reminder_email: null
    };

    await supabase.from('plans').insert({
      id: demoPlanId,
      session_id: 'demo-session-0000-0000-000000000001',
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
        if (task.slug === 'notify-icici-branch' || task.slug === 'notify-pnb-branch' || task.slug === 'notify-other-bank') return false;
        if (task.slug.startsWith('property-mutation-')) return task.slug === 'property-mutation-karnataka';
        return true;
      }
      return requires.every(flag => (demoProfile as any)[flag] === true);
    });

    const demoPlanTasks = filteredTasksArr.map(task => {
      const dueDate = new Date(new Date('2026-06-12').getTime() + task.priority_week * 7 * 24 * 60 * 60 * 1000);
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
    console.log('Supabase seeded with tasks, templates and demo plan.');
  }
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', has_gemini: !!hasApiKey });
});

// Endpoint 1: Parse death certificate
app.post('/api/intake/parse-cert', async (req, res) => {
  try {
    const { fileData, mimeType } = req.body;
    if (!fileData || !mimeType) return res.status(400).json({ success: false, error: 'Please upload a file' });

    if (!ai) {
      return res.json({
        success: true,
        data: { deceased_name: "Rajesh Kumar", date_of_death: "2026-06-12", place_of_death: "Bangalore, Karnataka", death_cert_number: "KA-2026-004812", confidence: "high" },
        needs_manual_review: false,
        warning: "Running with simulated parsing (no Gemini API key configured)."
      });
    }

    const prompt = `You are extracting data from an Indian death certificate. Return ONLY a JSON object with these exact keys: {"deceased_name":"full name","date_of_death":"YYYY-MM-DD","place_of_death":"city/village","death_cert_number":"reg number if visible","registration_district":"district if visible","confidence":"high"|"medium"|"low"}. Use null for missing fields.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [{ inlineData: { mimeType, data: fileData } }, prompt],
      config: { responseMimeType: "application/json" }
    });

    const jsonResult = JSON.parse(response.text || '{}');
    res.json({ success: true, data: jsonResult, needs_manual_review: jsonResult.confidence === 'low' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Endpoint 2: Submit intake form
app.post('/api/intake/submit-form', async (req, res) => {
  try {
    const data = req.body;
    const planId = data.plan_id || `plan-${Date.now()}`;
    const sessionId = data.session_id || 'default-session';

    const profile: Profile = {
      state: data.state_of_residence,
      banks: data.banks || [],
      was_employed: data.was_employed === true || data.was_employed === 'yes',
      employer_name: data.employer_name || null,
      has_epf: data.has_epf === true || data.has_epf === 'yes',
      has_pension: data.has_pension === true || data.has_pension === 'yes',
      has_group_insurance: data.was_employed === true || data.was_employed === 'yes',
      has_lic: data.has_lic === true || data.has_lic !== 'no',
      lic_policy_known: data.lic_policy_known === true || data.has_lic === 'yes-known',
      has_property: data.has_property === true || data.has_property === 'yes',
      has_rental_property: data.has_rental_property === true || data.has_rental_property === 'yes',
      has_vehicle: data.has_vehicle === true || data.has_vehicle === 'yes',
      reminder_email: data.reminder_email || null,
    };

    // Remove existing plan
    await supabase.from('plan_tasks').delete().eq('plan_id', planId);
    await supabase.from('plans').delete().eq('id', planId);

    await supabase.from('plans').insert({
      id: planId, session_id: sessionId,
      deceased_name: data.deceased_name,
      deceased_dob: data.deceased_dob || null,
      date_of_death: data.date_of_death,
      place_of_death: data.place_of_death || null,
      death_cert_number: data.death_cert_number || null,
      state_of_residence: data.state_of_residence,
      profile, summary_text: null,
      created_at: new Date().toISOString(),
      reminder_email: data.reminder_email || null
    });

    res.json({ success: true, plan_id: planId, session_id: sessionId, ready_for_plan: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Endpoint 3: Generate plan
app.post('/api/plan/generate', async (req, res) => {
  try {
    const { plan_id } = req.body;

    const { data: planRow } = await supabase.from('plans').select('*').eq('id', plan_id).single();
    if (!planRow) return res.status(404).json({ success: false, error: 'Plan not found' });

    const plan = planRow as Plan;
    const profile = plan.profile;

    const { data: allTasks } = await supabase.from('tasks').select('*');
    const tasks = (allTasks || []) as Task[];

    let filteredTasks = tasks.filter(task => {
      if (!task.is_active) return false;
      if (task.slug.startsWith('property-mutation-')) {
        const stateSlugMap: Record<string, string> = {
          "Karnataka": "property-mutation-karnataka", "Maharashtra": "property-mutation-maharashtra",
          "Tamil Nadu": "property-mutation-tamilnadu", "Delhi": "property-mutation-delhi",
          "Uttar Pradesh": "property-mutation-up"
        };
        return task.slug === (stateSlugMap[profile.state] || 'property-mutation-generic');
      }
      if (task.slug.startsWith('notify-')) {
        if (task.slug === 'notify-sbi-branch') return profile.banks.includes('SBI');
        if (task.slug === 'notify-hdfc-branch') return profile.banks.includes('HDFC');
        if (task.slug === 'notify-icici-branch') return profile.banks.includes('ICICI');
        if (task.slug === 'notify-pnb-branch') return profile.banks.includes('PNB');
        if (task.slug === 'notify-other-bank') return profile.banks.filter(b => !['SBI','HDFC','ICICI','PNB'].includes(b)).length > 0;
      }
      if (task.slug === 'lic-policy-trace') return profile.has_lic && !profile.lic_policy_known;
      const requires = task.conditions.requires || [];
      if (requires.length === 0) return true;
      return requires.every(flag => (profile as any)[flag] === true);
    });

    const deathDate = new Date(plan.date_of_death);
    const planTasks: PlanTask[] = filteredTasks.map(task => {
      let assignedWeek = task.priority_week;
      task.depends_on.forEach(dep => {
        const parent = filteredTasks.find(pt => pt.slug === dep);
        if (parent && parent.priority_week >= assignedWeek) assignedWeek = parent.priority_week + 1;
      });
      const dueDate = new Date(deathDate.getTime() + assignedWeek * 7 * 24 * 60 * 60 * 1000);
      return {
        id: `pt-${plan_id}-${task.slug}`,
        plan_id,
        task_slug: task.slug,
        assigned_week: assignedWeek,
        due_date: dueDate.toISOString().split('T')[0],
        status: 'pending',
        notes: null,
        completed_at: null
      };
    });

    await supabase.from('plan_tasks').delete().eq('plan_id', plan_id);
    await supabase.from('plan_tasks').insert(planTasks);

    let summaryText = `Your personalized 90-day plan lists ${planTasks.length} milestones. Focus first on registering the death and requesting official death certificate records in ${plan.state_of_residence}.`;

    if (ai) {
      try {
        const aiPrompt = `The deceased, ${plan.deceased_name}, passed away on ${plan.date_of_death} in ${plan.state_of_residence}. Write a 2-3 sentence warm, supportive, precise summary for the surviving family covering administrative milestones (banks: ${profile.banks.join(', ')}).`;
        const response = await ai.models.generateContent({ model: "gemini-2.0-flash", contents: aiPrompt });
        if (response.text) summaryText = response.text.trim();
      } catch (e) { console.error('Gemini summary failed:', e); }
    }

    await supabase.from('plans').update({ summary_text: summaryText }).eq('id', plan_id);

    res.json({ success: true, plan_id, session_id: plan.session_id, deceased_name: plan.deceased_name, total_tasks: planTasks.length, summary_text: summaryText });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Endpoint 4: Get plan
app.get('/api/plan/:plan_id', async (req, res) => {
  try {
    const { plan_id } = req.params;

    const { data: planRow } = await supabase.from('plans').select('*').eq('id', plan_id).single();
    if (!planRow) return res.status(404).json({ success: false, error: 'Plan not found' });

    const { data: planTaskRows } = await supabase.from('plan_tasks').select('*').eq('plan_id', plan_id);
    const { data: taskDefs } = await supabase.from('tasks').select('*');

    const tasks_by_week: Record<number, any[]> = {};
    (planTaskRows || []).forEach((pt: any) => {
      const taskDef = (taskDefs || []).find((t: any) => t.slug === pt.task_slug);
      if (taskDef) {
        const enriched = { ...taskDef, task_id: pt.id, due_date: pt.due_date, assigned_week: pt.assigned_week, status: pt.status, user_notes: pt.notes, has_letter: !!taskDef.letter_template_key };
        if (!tasks_by_week[pt.assigned_week]) tasks_by_week[pt.assigned_week] = [];
        tasks_by_week[pt.assigned_week].push(enriched);
      }
    });

    res.json({ success: true, plan: planRow, tasks_by_week });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Endpoint 5: Update task
app.patch('/api/plan/:plan_id/tasks/:task_slug', async (req, res) => {
  try {
    const { plan_id, task_slug } = req.params;
    const { status, notes } = req.body;

    const updates: any = {};
    if (status) {
      updates.status = status;
      updates.completed_at = status === 'done' ? new Date().toISOString() : null;
    }
    if (notes !== undefined) updates.notes = notes;

    const { data } = await supabase.from('plan_tasks').update(updates).eq('plan_id', plan_id).eq('task_slug', task_slug).select().single();
    if (!data) return res.status(404).json({ success: false, error: 'Task not found' });

    res.json({ success: true, task: data });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Endpoint 6: Generate letter
app.post('/api/letters/generate', async (req, res) => {
  try {
    const { plan_id, task_slug } = req.body;

    const { data: planRow } = await supabase.from('plans').select('*').eq('id', plan_id).single();
    if (!planRow) return res.status(404).json({ success: false, error: 'Plan not found' });
    const plan = planRow as Plan;

    const { data: taskRow } = await supabase.from('tasks').select('*').eq('slug', task_slug).single();
    if (!taskRow || !taskRow.letter_template_key) return res.status(400).json({ success: false, error: 'No template for this task' });

    const { data: templateRow } = await supabase.from('letter_templates').select('*').eq('key', taskRow.letter_template_key).single();
    if (!templateRow) return res.status(404).json({ success: false, error: 'Template not found' });

    let institutionName = 'Recipient Institution';
    if (task_slug.includes('sbi')) institutionName = 'State Bank of India';
    else if (task_slug.includes('hdfc')) institutionName = 'HDFC Bank Ltd.';
    else if (task_slug.includes('icici')) institutionName = 'ICICI Bank Ltd.';
    else if (task_slug.includes('pnb')) institutionName = 'Punjab National Bank';
    else if (task_slug.includes('other-bank')) institutionName = 'The Branch Manager (Bank)';
    else if (task_slug.includes('employer')) institutionName = plan.profile.employer_name || 'Employer HR Office';
    else if (task_slug.includes('electricity')) institutionName = DISCOM_MAP[plan.state_of_residence] || DISCOM_MAP['default'];
    else if (task_slug.includes('gas')) institutionName = 'The Gas Distributor (HP/Indane/Bharat Gas)';
    else if (task_slug.includes('internet')) institutionName = 'Broadband Internet Service Provider';

    const userPrompt = templateRow.user_prompt_template
      .replace(/{{deceased_name}}/g, plan.deceased_name)
      .replace(/{{date_of_death}}/g, plan.date_of_death)
      .replace(/{{institution_name}}/g, institutionName)
      .replace(/{{state_of_residence}}/g, plan.state_of_residence)
      .replace(/{{employer_name}}/g, plan.profile.employer_name || 'your Organization Desk')
      .replace(/{{claimant_name}}/g, 'the nominee / legal heir');

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    if (ai) {
      try {
        const stream = await ai.models.generateContentStream({ model: "gemini-2.0-flash", contents: userPrompt, config: { systemInstruction: templateRow.system_prompt } });
        let fullDraft = '';
        for await (const chunk of stream) {
          if (chunk.text) {
            fullDraft += chunk.text;
            res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
          }
        }
        const { data: ptRow } = await supabase.from('plan_tasks').select('id').eq('plan_id', plan_id).eq('task_slug', task_slug).single();
        if (ptRow) {
          await supabase.from('generated_letters').delete().eq('plan_task_id', ptRow.id);
          await supabase.from('generated_letters').insert({ id: `gl-${Date.now()}`, plan_task_id: ptRow.id, letter_text: fullDraft, generated_at: new Date().toISOString() });
        }
      } catch (e) {
        const fallback = getSimulatedLetter(templateRow.key, plan, institutionName);
        res.write(`data: ${JSON.stringify({ text: "*(Fallback letter)*\n\n" + fallback })}\n\n`);
      }
    } else {
      const simulated = getSimulatedLetter(templateRow.key, plan, institutionName);
      res.write(`data: ${JSON.stringify({ text: "\n" + simulated })}\n\n`);
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Endpoint 7: Subscribe reminders
app.post('/api/reminders/subscribe', async (req, res) => {
  try {
    const { plan_id, email } = req.body;
    await supabase.from('plans').update({ reminder_email: email }).eq('id', plan_id);
    res.json({ success: true, message: `Weekly reminders subscribed for ${email}` });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

function getSimulatedLetter(key: string, plan: Plan, instName: string): string {
  const today = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
  if (key === 'bank-notification') {
    return `To,\nThe Branch Manager,\n${instName},\nBranch Office.\n\nDate: ${today}\n\nSubject: Notification of Death of Account Holder ${plan.deceased_name}\n\nRespected Sir/Madam,\n\nWe regret to inform you that ${plan.deceased_name}, an account holder with your branch, passed away on ${plan.date_of_death} in ${plan.state_of_residence}.\n\nWe request you to:\n1. Note this death on bank records.\n2. Halt any standing instructions on his accounts.\n3. Provide the claim documents list for the nominee.\n\nEnclosed: Certified copy of Death Certificate.\n\nYours faithfully,\n(Nominee / Legal Heir)`;
  }
  if (key === 'lic-claim') {
    return `To,\nThe Branch Manager,\nLIC of India.\n\nDate: ${today}\n\nSubject: Death Intimation of Policyholder ${plan.deceased_name}\n\nRespected Sir,\n\nI write to notify you that policyholder ${plan.deceased_name} passed away on ${plan.date_of_death} in ${plan.state_of_residence}.\n\nAs the nominee, I request you to initiate the death claim and share the required forms.\n\nEnclosed: Death Certificate copy.\n\nSincerely,\n(Nominee)`;
  }
  return `To,\nThe Administrative Head,\n${instName}.\n\nDate: ${today}\n\nSubject: Intimation of Demise of ${plan.deceased_name}\n\nRespected Sir,\n\nThis notifies you that ${plan.deceased_name} passed away on ${plan.date_of_death}. Kindly update your records and provide relevant claim documents to the legal heir.\n\nEnclosed: Death Certificate.\n\nThank you,\n(Legal Heir)`;
}

async function startServer() {
  await seedIfEmpty();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GriefGuide running at http://localhost:${PORT}`);
  });
}

startServer();
