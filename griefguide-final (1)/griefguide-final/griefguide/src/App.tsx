import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, 
  ChevronRight, 
  Check, 
  FileText, 
  MapPin, 
  Calendar, 
  Building2, 
  HelpCircle, 
  Share2, 
  Mail, 
  BookOpen, 
  Clock, 
  ArrowLeft,
  ChevronDown,
  ExternalLink,
  Copy,
  Plus,
  Compass,
  AlertCircle,
  Search,
  Filter,
  Sparkles,
  CheckCircle,
  FolderOpen,
  Info,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Plan, PlanTask, Task, Profile } from './types';

// Constants for State Names & terminology overrides
const STATE_TERMINOLOGY: Record<string, { pattaName: string; heirCertName: string; authorityName: string }> = {
  "Tamil Nadu": { pattaName: "Patta Transfer", heirCertName: "Varisu Certificate", authorityName: "Taluk Office (Tahsildar)" },
  "Uttar Pradesh": { pattaName: "Dakhil Kharij", heirCertName: "Uttradhikari Praman Patra", authorityName: "Lekhpal / Tehsildar" },
  "Karnataka": { pattaName: "e-Khata Transfer", heirCertName: "Legal Heir Certificate", authorityName: "BBMP e-Khata Portal" },
  "Maharashtra": { pattaName: "7/12 Mutation", heirCertName: "Legal Heir Certificate", authorityName: "Talathi / City Survey Office" },
  "Delhi": { pattaName: "Tehsil Mutation", heirCertName: "Legal Heir Certificate", authorityName: "SDM Office (Revenue Dept)" },
  "default": { pattaName: "Property Mutation", heirCertName: "Legal Heir Certificate", authorityName: "Local Revenue Office" }
};

// Comfort messages to display on the dashboard for families
const COMFORT_MESSAGES = [
  "One step at a time. Do not feel rushed; bereavement administrative matters can wait, focus on yourself.",
  "You do not have to finish everything today. Tackle one single file, then pause.",
  "Take deep drafts of breath. Grief is unpredictable, and administrative systems are slow by nature.",
  "Your emotional peace is worth more than any bureaucratic deadline. Set strict hours to rest."
];

export default function App() {
  const [currentPlanId, setCurrentPlanId] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Dynamic Ambient & Metronome Systems
  const [ambientTheme, setAmbientTheme] = useState<'morning-mist' | 'forest-dusk' | 'golden-sunset'>('morning-mist');
  const [isBreathingGuided, setIsBreathingGuided] = useState<boolean>(true);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'exhale'>('inhale');

  useEffect(() => {
    if (!isBreathingGuided) return;
    const interval = setInterval(() => {
      setBreathPhase(prev => (prev === 'inhale' ? 'exhale' : 'inhale'));
    }, 4000);
    return () => clearInterval(interval);
  }, [isBreathingGuided]);

  // Intake State
  const [step, setStep] = useState<1 | 2>(1);
  const [isParsingDoc, setIsParsingDoc] = useState<boolean>(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState<boolean>(false);
  
  // Intake Form State
  const [deceasedName, setDeceasedName] = useState<string>('');
  const [dateOfDeath, setDateOfDeath] = useState<string>('');
  const [placeOfDeath, setPlaceOfDeath] = useState<string>('');
  const [deathCertNumber, setDeathCertNumber] = useState<string>('');
  const [stateOfResidence, setStateOfResidence] = useState<string>('Maharashtra');
  const [selectedBanks, setSelectedBanks] = useState<string[]>(['SBI']);
  const [wasEmployed, setWasEmployed] = useState<'yes' | 'no'>('no');
  const [employerName, setEmployerName] = useState<string>('');
  const [hasEpf, setHasEpf] = useState<'yes' | 'no'>('no');
  const [hasPension, setHasPension] = useState<'yes' | 'no'>('no');
  const [hasLic, setHasLic] = useState<'yes-known' | 'yes-unknown' | 'no'>('no');
  const [hasProperty, setHasProperty] = useState<'yes' | 'no'>('no');
  const [hasRentalProperty, setHasRentalProperty] = useState<'yes' | 'no'>('no');
  const [hasVehicle, setHasVehicle] = useState<'yes' | 'no'>('no');
  const [reminderEmail, setReminderEmail] = useState<string>('');

  // Generation screen
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStep, setGenerationStep] = useState<number>(0);
  const [breathingText, setBreathingText] = useState<string>("Inhale gently...");

  // Dashboard state
  const [plan, setPlan] = useState<Plan | null>(null);
  const [tasksByWeek, setTasksByWeek] = useState<Record<number, any[]>>({});
  const [expandedWeeks, setExpandedWeeks] = useState<Record<number, boolean>>({ 1: true });
  const [dashboardLoading, setDashboardLoading] = useState<boolean>(false);
  const [copySuccess, setCopySuccess] = useState<boolean>(false);

  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isDocsCabinetOpen, setIsDocsCabinetOpen] = useState<boolean>(false);
  const [randomQuote, setRandomQuote] = useState<string>(COMFORT_MESSAGES[0]);

  // Collected originals tracking
  const [collectedDocs, setCollectedDocs] = useState<string[]>(() => {
    const saved = localStorage.getItem('griefguide_collected_docs');
    return saved ? JSON.parse(saved) : [];
  });

  // Modal / Sidebar Task Detail State
  const [selectedTask, setSelectedTask] = useState<any | null>(null);
  const [isLetterModalOpen, setIsLetterModalOpen] = useState<boolean>(false);
  const [draftedLetterText, setDraftedLetterText] = useState<string>('');
  const [isDraftingLetter, setIsDraftingLetter] = useState<boolean>(false);
  const [manualNoteText, setManualNoteText] = useState<string>('');

  // Weekly email subscribe state
  const [subscribingEmail, setSubscribingEmail] = useState<string>('');
  const [subscribeStatus, setSubscribeStatus] = useState<string | null>(null);

  // Rotation of comfortable quote
  useEffect(() => {
    const rand = COMFORT_MESSAGES[Math.floor(Math.random() * COMFORT_MESSAGES.length)];
    setRandomQuote(rand);
  }, [currentPlanId]);

  // Sync collected docs back to storage
  const handleToggleDocCollected = (docName: string) => {
    const nextArr = collectedDocs.includes(docName)
      ? collectedDocs.filter(d => d !== docName)
      : [...collectedDocs, docName];
    setCollectedDocs(nextArr);
    localStorage.setItem('griefguide_collected_docs', JSON.stringify(nextArr));
  };

  // Initialize session and check hash
  useEffect(() => {
    // Generate/retrieve Session UUID
    let sId = localStorage.getItem('griefguide_session_id');
    if (!sId) {
      sId = 'session-' + Math.random().toString(36).substring(2, 15) + '-' + Math.random().toString(36).substring(2, 11);
      localStorage.setItem('griefguide_session_id', sId);
    }
    setSessionId(sId);

    // Dynamic routing via hash change
    const checkHashRoute = async () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/plan/')) {
        const urlPlanId = hash.replace('#/plan/', '');
        setCurrentPlanId(urlPlanId);
        await fetchPlanData(urlPlanId);
      } else {
        // Clear layout
        setCurrentPlanId(null);
        setPlan(null);
        setStep(1);
        setIsLoading(false);
      }
    };

    checkHashRoute();
    window.addEventListener('hashchange', checkHashRoute);
    return () => window.removeEventListener('hashchange', checkHashRoute);
  }, []);

  // Fetch plan data
  const fetchPlanData = async (planId: string) => {
    setDashboardLoading(true);
    try {
      const response = await fetch(`/api/plan/${planId}`);
      if (response.ok) {
        const body = await response.json();
        setPlan(body.plan);
        setTasksByWeek(body.tasks_by_week);
        // Expand first week that contains pending tasks
        const weeks = Object.keys(body.tasks_by_week).map(Number).sort((a,b)=>a-b);
        const autoExpanded: Record<number, boolean> = {};
        let foundPending = false;
        weeks.forEach((w, index) => {
          const hasPending = body.tasks_by_week[w].some((t: any) => t.status !== 'done');
          if (hasPending && !foundPending) {
            autoExpanded[w] = true;
            foundPending = true;
          } else if (index === 0) {
            autoExpanded[w] = true;
          }
        });
        setExpandedWeeks(autoExpanded);
      } else {
        // Fallback or hash remove
        window.location.hash = '';
      }
    } catch (err) {
      console.error('Error fetching plan:', err);
    } finally {
      setDashboardLoading(false);
      setIsLoading(false);
    }
  };

  // Helper routine to execute files parsing
  const processUploadFile = async (file: File) => {
    setIsParsingDoc(true);
    setParseError(null);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        const mimeType = file.type;
        const cleanBase64 = base64String.split(',')[1];

        // API Call
        const response = await fetch('/api/intake/parse-cert', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileData: cleanBase64, mimeType })
        });

        if (response.ok) {
          const parseResult = await response.json();
          if (parseResult.success) {
            const data = parseResult.data;
            if (data.deceased_name) setDeceasedName(data.deceased_name);
            if (data.date_of_death) setDateOfDeath(data.date_of_death);
            if (data.place_of_death) setPlaceOfDeath(data.place_of_death);
            if (data.death_cert_number) setDeathCertNumber(data.death_cert_number);
            
            // Advance to form page with animation
            setStep(2);
          } else {
            setParseError("Could not automatically read. Please proceed using manual details.");
            setTimeout(() => setStep(2), 2000);
          }
        } else {
          setParseError("Problem communicating with cert reader. Directing you to details form...");
          setTimeout(() => setStep(2), 2000);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setParseError("Unable to open or read file. Let's fill out details manually.");
      setTimeout(() => setStep(2), 2000);
    } finally {
      setIsParsingDoc(false);
    }
  };

  // Drag and drop event handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processUploadFile(file);
    }
  };

  // Input file handler
  const handleUploadedFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processUploadFile(file);
    }
  };

  // Submit Supplement Form
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deceasedName || !dateOfDeath) {
      alert("Please provide the Deceased family member's Name and Date of Demise.");
      return;
    }

    setIsGenerating(true);
    setGenerationStep(1);

    // Dynamic mindfulness breathing cycle phrases
    const phrases = ["Inhale slowly. Let yourself find center...", "Hold. We are locating state portals...", "Exhale. Building the stress-free sequence..."];
    let phraseIndex = 0;
    const phrasingInterval = setInterval(() => {
      phraseIndex = (phraseIndex + 1) % phrases.length;
      setBreathingText(phrases[phraseIndex]);
    }, 2500);

    // Staggered sequence generation loader steps for UI choreography
    setTimeout(() => setGenerationStep(2), 2000);
    setTimeout(() => setGenerationStep(3), 4000);

    try {
      const planId = `plan-${Date.now()}`;
      const payload = {
        plan_id: planId,
        session_id: sessionId,
        deceased_name: deceasedName,
        date_of_death: dateOfDeath,
        place_of_death: placeOfDeath,
        death_cert_number: deathCertNumber,
        state_of_residence: stateOfResidence,
        banks: selectedBanks,
        was_employed: wasEmployed,
        employer_name: wasEmployed === 'yes' ? employerName : null,
        has_epf: wasEmployed === 'yes' && hasEpf === 'yes',
        has_pension: wasEmployed === 'yes' && hasPension === 'yes',
        has_lic: hasLic !== 'no',
        lic_policy_known: hasLic === 'yes-known',
        has_property: hasProperty === 'yes',
        has_rental_property: hasRentalProperty === 'yes',
        has_vehicle: hasVehicle === 'yes',
        reminder_email: reminderEmail || null
      };

      // 1. Submit Profile
      const intakeRes = await fetch('/api/intake/submit-form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!intakeRes.ok) throw new Error('Intake submission failed');

      // 2. Generate Plan
      const generateRes = await fetch('/api/plan/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan_id: planId, session_id: sessionId })
      });

      if (!generateRes.ok) throw new Error('Plan core calculation failed');

      clearInterval(phrasingInterval);
      setTimeout(() => {
        setIsGenerating(false);
        window.location.hash = `#/plan/${planId}`;
      }, 5500);

    } catch (err) {
      clearInterval(phrasingInterval);
      console.error(err);
      alert("A server error interrupted building the program. Please try again.");
      setIsGenerating(false);
    }
  };

  // Toggle bank multiselect chips
  const handleBankToggle = (bankName: string) => {
    if (selectedBanks.includes(bankName)) {
      setSelectedBanks(selectedBanks.filter(b => b !== bankName));
    } else {
      setSelectedBanks([...selectedBanks, bankName]);
    }
  };

  // Update task checklist Status
  const handleToggleTaskStatus = async (task: any, currentStatus: string) => {
    const newStatus = currentStatus === 'done' ? 'pending' : 'done';

    // Optimistic UI update
    setTasksByWeek(prev => {
      const cloned = { ...prev };
      const weekTasks = cloned[task.assigned_week] || [];
      const index = weekTasks.findIndex((t: any) => t.slug === task.slug);
      if (index > -1) {
        weekTasks[index] = { ...weekTasks[index], status: newStatus };
      }
      return cloned;
    });

    if (selectedTask && selectedTask.slug === task.slug) {
      setSelectedTask(prev => ({ ...prev, status: newStatus }));
    }

    try {
      await fetch(`/api/plan/${plan?.id}/tasks/${task.slug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
    } catch (err) {
      console.error('Failed to patch status on db:', err);
    }
  };

  // Autosave notes inside detail view on blur
  const handleSaveNotes = async () => {
    if (!selectedTask || !plan) return;
    try {
      await fetch(`/api/plan/${plan.id}/tasks/${selectedTask.slug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: manualNoteText })
      });

      // Update local task state
      setTasksByWeek(prev => {
        const cloned = { ...prev };
        const weekTasks = cloned[selectedTask.assigned_week] || [];
        const index = weekTasks.findIndex((t: any) => t.slug === selectedTask.slug);
        if (index > -1) {
          weekTasks[index] = { ...weekTasks[index], user_notes: manualNoteText };
        }
        return cloned;
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Draft letter utilizing SSE
  const handleDraftLetter = async (taskSlug: string) => {
    setIsLetterModalOpen(true);
    setDraftedLetterText('');
    setIsDraftingLetter(true);

    try {
      const response = await fetch('/api/letters/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan_id: plan?.id, task_slug: taskSlug })
      });

      if (!response.body) throw new Error('ReadableStream not active');

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");

      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          setIsDraftingLetter(false);
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6).trim();
            if (dataStr === '[DONE]') {
              setIsDraftingLetter(false);
              break;
            }
            try {
              const dataObj = JSON.parse(dataStr);
              if (dataObj.text) {
                setDraftedLetterText(prev => prev + dataObj.text);
              }
            } catch (err) {
              // ignore partial segment parse error
            }
          }
        }
      }
    } catch (err) {
      console.error('Error streaming letter:', err);
      setIsDraftingLetter(false);
      setDraftedLetterText("Something went wrong drafting this request. Feel free to use the default formatted letter below:\n\n[LETTER DRAFT FALLBACK]");
    }
  };

  // Subscribe weekly report
  const handleWeeklySubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subscribingEmail) return;

    try {
      const res = await fetch('/api/reminders/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan_id: plan?.id, email: subscribingEmail })
      });
      if (res.ok) {
        setSubscribeStatus("Successfully enabled! You will receive weekly reminders.");
        setSubscribingEmail('');
      } else {
        setSubscribeStatus("Failed to subscribe at this moment.");
      }
    } catch (err) {
      setSubscribeStatus("Error joining the updates.");
    }
  };

  // Calculate percentage progress securely
  const getProgressStats = () => {
    let totals = 0;
    let completed = 0;
    Object.values(tasksByWeek).forEach((arr: any) => {
      totals += arr.length;
      completed += arr.filter((t: any) => t.status === 'done').length;
    });
    return {
      totals,
      completed,
      pct: totals > 0 ? Math.round((completed / totals) * 100) : 0
    };
  };

  const pStats = getProgressStats();

  // Dynamic document aggregator across all active tasks
  const aggregateRequiredDocuments = () => {
    const docsMap: Record<string, { name: string; copies: number; completedCount: number; associatedTasks: string[] }> = {};
    Object.values(tasksByWeek).forEach((tasksList: any) => {
      tasksList.forEach((task: any) => {
        if (task.documents && task.documents.length > 0) {
          task.documents.forEach((doc: any) => {
            const key = doc.name.trim();
            if (!docsMap[key]) {
              docsMap[key] = {
                name: doc.name,
                copies: doc.copies || 1,
                completedCount: task.status === 'done' ? 1 : 0,
                associatedTasks: [task.name]
              };
            } else {
              docsMap[key].copies = Math.max(docsMap[key].copies, doc.copies || 1);
              if (task.status === 'done') {
                docsMap[key].completedCount += 1;
              }
              if (!docsMap[key].associatedTasks.includes(task.name)) {
                docsMap[key].associatedTasks.push(task.name);
              }
            }
          });
        }
      });
    });
    return Object.values(docsMap);
  };

  const aggregatedDocs = aggregateRequiredDocuments();
  const collectedDocsCount = aggregatedDocs.filter(d => collectedDocs.includes(d.name)).length;

  // Categories helper coloring
  const getCategoryTheme = (cat: string) => {
    switch (cat) {
      case 'banking': return { bg: 'bg-emerald-50 text-emerald-800 border-emerald-100', text: 'text-emerald-800', label: 'Banking & Lockers' };
      case 'government': return { bg: 'bg-amber-50 text-amber-800 border-amber-100', text: 'text-amber-800', label: 'Government & ID' };
      case 'insurance': return { bg: 'bg-indigo-50 text-indigo-800 border-indigo-100', text: 'text-indigo-800', label: 'Insurance Claim' };
      case 'property': return { bg: 'bg-rose-50 text-rose-800 border-rose-100', text: 'text-rose-800', label: 'Real Estate / Property' };
      case 'employer': return { bg: 'bg-sky-50 text-sky-800 border-sky-100', text: 'text-sky-800', label: 'Employer & EPF' };
      case 'utilities': return { bg: 'bg-stone-100 text-stone-800 border-stone-200', text: 'text-stone-800', label: 'House Utilities' };
      default: return { bg: 'bg-neutral-50 text-neutral-800 border-neutral-100', text: 'text-neutral-700', label: 'Digital accounts' };
    }
  };

  // Categories list for chips filtering
  const CATEGORIES = [
    { value: 'all', label: 'Show All Areas' },
    { value: 'government', label: 'Government & ID' },
    { value: 'banking', label: 'Banking' },
    { value: 'insurance', label: 'Premium Claims' },
    { value: 'employer', label: 'EPF & Corporate' },
    { value: 'property', label: 'Property & Land' },
    { value: 'utilities', label: 'Utilities' }
  ];

  // Dynamic preview variables for the live questionnaire checklist (Step 2)
  const getPlanCustomizationStats = () => {
    let baseTasks = 12;
    let desc = "Generating baseline procedural steps.";
    let highlights: string[] = [];

    if (stateOfResidence) {
      const pName = STATE_TERMINOLOGY[stateOfResidence]?.pattaName || "Property Mutation";
      const hName = STATE_TERMINOLOGY[stateOfResidence]?.heirCertName || "Heir Certificate";
      highlights.push(`Configured for ${stateOfResidence}'s ${pName} and ${hName} protocols.`);
    }

    if (selectedBanks.length > 0) {
      baseTasks += selectedBanks.length * 2;
      highlights.push(`Schedules claim cycles for ${selectedBanks.length} active banks (${selectedBanks.join(', ')}).`);
    }

    if (wasEmployed === 'yes') {
      baseTasks += 5;
      highlights.push("Maps corporate survivor claims, company PF, and gratuity payouts.");
    }

    if (hasLic !== 'no') {
      baseTasks += 3;
      highlights.push("Schedules LIC / insurance term payout claims.");
    }

    if (hasProperty === 'yes') {
      baseTasks += 4;
      highlights.push(`Sequences property title record transfer.`);
    }

    if (hasVehicle === 'yes') {
      baseTasks += 2;
      highlights.push("Schedules transport RTO transfer checklists.");
    }

    return {
      estimatedTasks: baseTasks,
      highlights
    };
  };

  const previewStats = getPlanCustomizationStats();

  const activeThemeColors = {
    'morning-mist': {
      orb1: 'bg-teal-200/25',
      orb2: 'bg-cyan-100/30',
      orb3: 'bg-emerald-50/40',
    },
    'forest-dusk': {
      orb1: 'bg-emerald-200/20',
      orb2: 'bg-stone-200/30',
      orb3: 'bg-amber-100/20',
    },
    'golden-sunset': {
      orb1: 'bg-orange-100/30',
      orb2: 'bg-rose-100/25',
      orb3: 'bg-amber-100/35',
    }
  }[ambientTheme];

  return (
    <div className="min-h-screen text-stone-900 selection:bg-emerald-800/10 text-[15px] leading-relaxed relative overflow-x-hidden pb-12 transition-colors duration-1000 bg-[#FAF8F5]">
      
      {/* BACKGROUND GRAPHICS LAYER (SERENE INTERACTIVE PATTERNS) */}
      <div className="absolute inset-0 z-0 pointer-events-none select-none">
        {/* Modern Fine Zen Line Grid */}
        <div id="zen-backdrop-grid" className="absolute inset-0 opacity-[0.3] bg-[linear-gradient(to_right,#8080800d_1px,transparent_1px),linear-gradient(to_bottom,#8080800d_1px,transparent_1px)] bg-[size:32px_32px]" />
        
        {/* Soft Radial Grid Vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,#FAF8F5_85%)]" />

        {/* Ambient Halo 1: Pulsating core (Guides breathing) */}
        <motion.div 
          animate={{
            scale: isBreathingGuided ? (breathPhase === 'inhale' ? 1.45 : 0.95) : 1.1,
            x: [0, 45, 0],
            y: [0, -35, 0],
            opacity: isBreathingGuided ? (breathPhase === 'inhale' ? 0.75 : 0.55) : 0.65
          }}
          transition={{
            scale: { duration: 4, ease: "easeInOut" },
            x: { duration: 25, repeat: Infinity, ease: "easeInOut" },
            y: { duration: 21, repeat: Infinity, ease: "easeInOut" }
          }}
          className={`absolute rounded-full w-[45rem] h-[45rem] blur-[110px] -top-36 -right-36 transition-all duration-1000 filter ${activeThemeColors.orb1}`}
        />

        {/* Ambient Halo 2: Balancing slow hover */}
        <motion.div 
          animate={{
            scale: isBreathingGuided ? (breathPhase === 'inhale' ? 0.9 : 1.25) : 1.0,
            x: [0, -40, 0],
            y: [0, 45, 0],
            opacity: isBreathingGuided ? (breathPhase === 'inhale' ? 0.4 : 0.6) : 0.5
          }}
          transition={{
            scale: { duration: 4, ease: "easeInOut" },
            x: { duration: 29, repeat: Infinity, ease: "easeInOut" },
            y: { duration: 24, repeat: Infinity, ease: "easeInOut" }
          }}
          className={`absolute rounded-full w-[35rem] h-[35rem] blur-[100px] bottom-12 -left-48 transition-all duration-1000 filter ${activeThemeColors.orb2}`}
        />

        {/* Ambient Halo 3: Auxiliary heart-beat center */}
        <motion.div 
          animate={{
            scale: isBreathingGuided ? (breathPhase === 'inhale' ? 1.2 : 0.85) : 1.0,
            opacity: isBreathingGuided ? (breathPhase === 'inhale' ? 0.5 : 0.3) : 0.4
          }}
          transition={{
            scale: { duration: 4, ease: "easeInOut" }
          }}
          className={`absolute rounded-full w-[25rem] h-[25rem] blur-[90px] top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-1000 filter ${activeThemeColors.orb3}`}
        />
        
        {/* Soft floating dust elements to represent peaceful memories */}
        <div className="absolute inset-0 overflow-hidden">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <motion.div
              key={i}
              initial={{ 
                x: Math.random() * 1000 + 100, 
                y: Math.random() * 800 + 200, 
                opacity: Math.random() * 0.2 + 0.1,
                scale: Math.random() * 0.6 + 0.4 
              }}
              animate={{
                y: [null, -110, 20],
                opacity: [0.15, 0.4, 0.15],
              }}
              transition={{
                duration: 15 + i * 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute w-2.5 h-2.5 rounded-full bg-stone-300/60 blur-[1px]"
            />
          ))}
        </div>
      </div>
      
      {/* 1. HEADER SECTION */}
      <nav id="griefguide-navbar" className="border-b border-stone-200/60 bg-white/70 backdrop-blur-md sticky top-0 z-40 px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center space-x-3 cursor-pointer z-10" onClick={() => window.location.hash = ''}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-stone-900 to-stone-800 flex items-center justify-center text-stone-100 font-serif font-semibold text-xl shadow-md border border-stone-700/30">
            G
          </div>
          <div>
            <h1 className="font-serif font-bold text-xl tracking-tight text-stone-900 flex items-center gap-1.5">
              <span>GriefGuide</span>
              <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-full font-mono uppercase tracking-wider border border-emerald-100/60">Companion</span>
            </h1>
            <p className="text-[10px] font-mono tracking-widest uppercase text-stone-500 font-semibold">Bereavement Bureaucracy Assistant</p>
          </div>
        </div>

        {/* INTERACTIVE AMBIENT CALM SYSTEM CONTROLLER */}
        <div className="hidden md:flex items-center space-x-3.5 bg-white/95 border border-stone-200 px-3 py-1.5 rounded-xl transition-all shadow-sm z-50">
          <div className="flex items-center space-x-1.5 min-w-[120px]">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 ${isBreathingGuided ? '' : 'hidden'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isBreathingGuided ? 'bg-emerald-500' : 'bg-stone-400'}`}></span>
            </span>
            <span className="text-[10px] font-mono text-stone-600 font-semibold uppercase tracking-tight">
              {isBreathingGuided ? (breathPhase === 'inhale' ? 'INHALE gently ...' : 'EXHALE slowly ...') : 'PULSE PAUSED'}
            </span>
          </div>

          <div className="h-4 w-px bg-stone-200" />

          {/* Theme toggles */}
          <div className="flex items-center space-x-1">
            <button 
              type="button"
              onClick={() => { setAmbientTheme('morning-mist'); if(!isBreathingGuided) setIsBreathingGuided(true); }}
              className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all ${ambientTheme === 'morning-mist' ? 'bg-stone-100 text-emerald-800 shadow-3xs border border-stone-200/55 font-semibold' : 'text-stone-400 hover:text-stone-700'}`}
              title="Morning Mist theme: Teal auras"
            >
              Mist
            </button>
            <button 
              type="button"
              onClick={() => { setAmbientTheme('forest-dusk'); if(!isBreathingGuided) setIsBreathingGuided(true); }}
              className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all ${ambientTheme === 'forest-dusk' ? 'bg-stone-100 text-emerald-900 shadow-3xs border border-stone-200/55 font-semibold' : 'text-stone-400 hover:text-stone-700'}`}
              title="Sage Forest theme: Emerald auras"
            >
              Forest
            </button>
            <button 
              type="button"
              onClick={() => { setAmbientTheme('golden-sunset'); if(!isBreathingGuided) setIsBreathingGuided(true); }}
              className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all ${ambientTheme === 'golden-sunset' ? 'bg-stone-100 text-amber-900 shadow-3xs border border-stone-200/55 font-semibold' : 'text-stone-400 hover:text-stone-700'}`}
              title="Sunset theme: Warm golden auras"
            >
              Sunset
            </button>
          </div>

          <div className="h-4 w-px bg-stone-200" />

          <button 
            type="button"
            onClick={() => setIsBreathingGuided(!isBreathingGuided)}
            className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-all uppercase tracking-wider ${isBreathingGuided ? 'bg-stone-900 text-stone-100 border-stone-800 hover:bg-stone-800' : 'bg-white text-stone-500 border-stone-200 hover:text-stone-700'}`}
            title="Toggle the background breathing guide"
          >
            {isBreathingGuided ? 'Pause Pulse' : 'Start Pulse'}
          </button>
        </div>

        {plan && (
          <div className="flex items-center space-x-3 z-10">
            <span className="hidden lg:inline-flex items-center space-x-1 text-xs text-stone-500 font-mono bg-stone-100/80 px-2 py-1 rounded border border-stone-200/50">
              <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-pulse mr-1" />
              <span>ESTATE: {plan.deceased_name.toUpperCase()}</span>
            </span>
            <button 
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                setCopySuccess(true);
                setTimeout(() => setCopySuccess(false), 2000);
              }}
              className="py-1.5 px-3 rounded-lg bg-white border border-stone-200 hover:border-stone-400 text-xs text-stone-700 flex items-center space-x-1.5 transition-all shadow-xs"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="font-medium">{copySuccess ? "Copied Link!" : "Share Link"}</span>
            </button>
          </div>
        )}
      </nav>

      {/* 2. COMPASSIONATE MINDFUL GENERATION LOADING SCREEN */}
      <AnimatePresence>
        {isGenerating && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#FAF8F5]/95 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-center"
          >
            <div className="relative w-36 h-36 flex items-center justify-center mb-8">
              {/* Expanding glowing breathing core */}
              <motion.div 
                animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.1, 0.3] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-0 rounded-full bg-emerald-700"
              />
              <motion.div 
                animate={{ scale: [1, 1.25, 1], opacity: [0.5, 0.2, 0.5] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
                className="absolute inset-3 rounded-full bg-emerald-600"
              />
              <div className="w-24 h-24 rounded-full bg-stone-800 text-stone-100 flex items-center justify-center font-serif font-bold text-2xl shadow-xl border border-stone-700">
                G
              </div>
            </div>
            
            <div className="max-w-md space-y-4">
              <AnimatePresence mode="wait">
                <motion.p 
                  key={breathingText}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="font-serif italic text-lg text-emerald-800 font-medium"
                >
                  "{breathingText}"
                </motion.p>
              </AnimatePresence>

              <div className="space-y-2 pt-4 border-t border-stone-200/60">
                {generationStep === 1 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <h3 className="font-serif text-xl font-bold text-stone-800">Sifting central regulations...</h3>
                    <p className="text-xs text-stone-500 mt-1">Fetching local mutation acts and bank survivor forms for Sh. {deceasedName}.</p>
                  </motion.div>
                )}

                {generationStep === 2 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <h3 className="font-serif text-xl font-bold text-stone-800">Sequencing topological nodes...</h3>
                    <p className="text-xs text-stone-500 mt-1">Applying Kahn's DAG structure to ensure core certificates unlock secondary banks first.</p>
                  </motion.div>
                )}

                {generationStep === 3 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <h3 className="font-serif text-xl font-bold text-stone-700">Assembling print layouts...</h3>
                    <p className="text-xs text-stone-500 mt-1">Preparing formal draft forms and localizing guidelines. We are almost done.</p>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. MAIN CONTAINER ZONE */}
      <main className="max-w-7xl mx-auto px-4 py-8 relative z-10">
 
        {/* --- ROUTE A: INTAKE SCREENS --- */}
        {!plan && !isLoading && (
          <div className="max-w-5xl mx-auto space-y-8">
             
            {/* Compassionate welcome card */}
            <div className="text-center space-y-3 py-4 max-w-2xl mx-auto">
              <span className="text-xs font-mono text-emerald-800 uppercase tracking-widest font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">Dignity in administration</span>
              <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-stone-900 mt-1 leading-tight">
                Post-demise logistics, handled with serene simplicity.
              </h1>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
                In India, a family has to navigate up to 73 overlapping tasks (certificates, banks, mutations) during acute grief. GriefGuide handles the sequence so you can step gently.
              </p>
            </div>
 
            {/* Split intake card */}
            <div className="bg-white/85 backdrop-blur-md rounded-2xl border border-stone-200/90 shadow-lg shadow-stone-100/40 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[500px]">
               
              {/* Left Side: Steps & Form */}
              <div className="lg:col-span-7 border-r border-stone-200/60 pb-8 bg-white/40">
                
                {/* Tab select header */}
                <div className="flex border-b border-stone-200">
                  <button 
                    onClick={() => setStep(1)} 
                    className={`flex-1 py-4 text-center text-xs font-mono uppercase tracking-wider font-semibold transition-all ${step === 1 ? 'border-b-2 border-stone-800 text-stone-900 bg-stone-50/50' : 'text-stone-400 hover:text-stone-700'}`}
                  >
                    1. Upload Certificate
                  </button>
                  <button 
                    onClick={() => setStep(2)} 
                    className={`flex-1 py-4 text-center text-xs font-mono uppercase tracking-wider font-semibold transition-all ${step === 2 ? 'border-b-2 border-stone-800 text-stone-900 bg-stone-50/50' : 'text-stone-400 hover:text-stone-700'}`}
                  >
                    2. Family Questionnaire
                  </button>
                </div>

                <div className="p-6 sm:p-8">
                  
                  {/* STEP 1: GLOW DRAG DROP INTERACTIVE ZONE */}
                  {step === 1 && (
                    <div className="text-center py-6 space-y-6">
                      <div className="space-y-2">
                        <h2 className="font-serif text-2xl font-bold text-stone-900">Do you have a death certificate already?</h2>
                        <p className="text-stone-500 text-xs sm:text-sm max-w-md mx-auto">
                          Upload the scan or photo. Our model will immediately pull key names, places, and death dates so you don't type them.
                        </p>
                      </div>

                      {/* Dropzone with drag detection and active scan effects */}
                      <div 
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-2xl p-10 transition-all cursor-pointer block relative max-w-lg mx-auto ${
                          isDragActive 
                            ? 'border-emerald-600 bg-emerald-50/30 scale-[1.02] shadow-md' 
                            : 'border-stone-200 bg-stone-50/50 hover:border-stone-400'
                        }`}
                      >
                        <label className="cursor-pointer block">
                          <input 
                            type="file" 
                            accept="application/pdf,image/*" 
                            className="hidden" 
                            onChange={handleUploadedFile} 
                            disabled={isParsingDoc}
                          />
                          
                          {isParsingDoc ? (
                            <div className="flex flex-col items-center justify-center space-y-4 py-6">
                              {/* Glowing Scan Core */}
                              <div className="relative w-20 h-20 flex flex-col items-center justify-center">
                                <span className="absolute inset-0 rounded-full border border-emerald-600 animate-ping opacity-75" />
                                <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center shadow-xs">
                                  <FileText className="w-7 h-7" />
                                </div>
                              </div>
                              <div className="space-y-1">
                                <span className="text-emerald-800 font-medium text-sm font-mono block">Reading Certificate Metadata...</span>
                                <span className="text-[10px] text-stone-500 animate-pulse font-mono uppercase">Extracting state format & dates</span>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center space-y-4">
                              <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center text-stone-600 transition-all border border-stone-200 shadow-2xs">
                                <Upload className="w-6 h-6 text-stone-600" />
                              </div>
                              <div className="space-y-1">
                                <span className="font-semibold text-stone-800 text-base">Drop death certificate sheet here</span>
                                <span className="text-[11px] text-stone-500 block font-mono">PDF, PNG, JPEG formats up to 10MB</span>
                              </div>
                              <span className="inline-block py-1 px-3 bg-white border border-stone-200 rounded-lg text-xs font-semibold text-stone-700 hover:bg-stone-50 font-mono">Select From Device</span>
                            </div>
                          )}

                          {parseError && (
                            <div className="mt-4 p-3 bg-rose-50 text-rose-800 text-xs rounded-xl border border-rose-100 flex items-center justify-center space-x-1.5 max-w-sm mx-auto">
                              <AlertCircle className="w-4 h-4 text-rose-600" />
                              <span>{parseError}</span>
                            </div>
                          )}
                        </label>
                      </div>

                      {/* Navigation or Preseeded plan row */}
                      <div className="pt-4 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto">
                        <button 
                          onClick={() => setStep(2)} 
                          className="py-3 px-4 bg-white border border-stone-200 rounded-xl text-xs font-semibold text-stone-800 hover:bg-stone-50 flex items-center justify-center space-x-1 font-mono hover:border-stone-400 transition-colors"
                        >
                          <span>I'll write details myself</span>
                          <ArrowRight className="w-3.5 h-3.5 text-stone-500" />
                        </button>

                        <button 
                          onClick={() => { window.location.hash = '#/plan/demo-plan-uuid-0000-0000-000000000001'; }} 
                          className="py-3 px-4 bg-stone-900 border border-stone-800 text-stone-100 rounded-xl text-xs font-semibold hover:bg-stone-800 flex items-center justify-center space-x-1 font-mono transition-all"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                          <span>View Demo Plan Now</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* STEP 2: DETAILS QUESTIONNAIRE */}
                  {step === 2 && (
                    <form onSubmit={handleSubmitForm} className="space-y-6 text-left">
                      <div className="space-y-1">
                        <h3 className="font-serif text-2xl font-bold tracking-tight text-stone-900">Tell us details about Sh. deceased</h3>
                        <p className="text-xs text-stone-500">
                          These state regulations and financial answers hide irrelevant tasks (saving up to 40 wasted steps).
                        </p>
                      </div>

                      <div className="space-y-5">
                        
                        {/* Grid Form Details */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-mono uppercase tracking-wider text-stone-500 font-semibold">Deceased Full Name</label>
                            <input 
                              type="text" 
                              required 
                              value={deceasedName} 
                              onChange={(e) => setDeceasedName(e.target.value)}
                              placeholder="e.g., Rajesh Kumar" 
                              className="w-full border border-stone-200 bg-stone-50/30 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-stone-800 focus:bg-white transition-all shadow-2xs"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-mono uppercase tracking-wider text-stone-500 font-semibold">Date of Demise</label>
                            <input 
                              type="date" 
                              required 
                              value={dateOfDeath} 
                              onChange={(e) => setDateOfDeath(e.target.value)}
                              className="w-full border border-stone-200 bg-stone-50/30 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-stone-800 focus:bg-white transition-all shadow-2xs"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-mono uppercase tracking-wider text-stone-500 font-semibold">Place of Death</label>
                            <input 
                              type="text" 
                              value={placeOfDeath} 
                              onChange={(e) => setPlaceOfDeath(e.target.value)}
                              placeholder="e.g., Bangalore, Karnataka" 
                              className="w-full border border-stone-200 bg-stone-50/30 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-stone-800 focus:bg-white transition-all shadow-2xs"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-mono uppercase tracking-wider text-stone-500 font-semibold">Cert Registration Number</label>
                            <input 
                              type="text" 
                              value={deathCertNumber} 
                              onChange={(e) => setDeathCertNumber(e.target.value)}
                              placeholder="e.g., KA-2026-6419" 
                              className="w-full border border-stone-200 bg-stone-50/30 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-stone-800 focus:bg-white transition-all shadow-2xs"
                            />
                          </div>
                        </div>

                        {/* State selector */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono uppercase tracking-wider text-stone-500 font-semibold block">State of Residence (localizes laws & portal guides)</label>
                          <select 
                            value={stateOfResidence} 
                            onChange={(e) => setStateOfResidence(e.target.value)}
                            className="w-full border border-stone-200 bg-stone-200/20 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-stone-800 focus:bg-white transition-all shadow-2xs"
                          >
                            <option value="Karnataka">Karnataka (e-Khata, BBMP)</option>
                            <option value="Maharashtra">Maharashtra (7/12 Land Mutation, MCGM)</option>
                            <option value="Delhi">Delhi (Tehsil, Municipal MCD)</option>
                            <option value="Tamil Nadu">Tamil Nadu (Patta, Varisu Certificate)</option>
                            <option value="Uttar Pradesh">Uttar Pradesh (Dakhil Kharij Revenue)</option>
                            <option value="Other">Other India States (General Framework)</option>
                          </select>
                        </div>

                        {/* Banks checking chips */}
                        <div className="space-y-2 pt-2 border-t border-stone-100">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-stone-500 font-semibold block">Active savings / locker banks</span>
                          <div className="flex flex-wrap gap-2">
                            {['SBI', 'HDFC', 'ICICI', 'PNB', 'Axis', 'Other Bank'].map(b => {
                              const isChecked = selectedBanks.includes(b);
                              return (
                                <button
                                  key={b}
                                  type="button"
                                  onClick={() => handleBankToggle(b)}
                                  className={`py-1.5 px-3 rounded-lg border font-mono text-xs transition-all uppercase tracking-tight ${
                                    isChecked 
                                      ? 'bg-stone-800 border-stone-800 text-stone-100 shadow-xs scale-98 font-bold' 
                                      : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'
                                  }`}
                                >
                                  {b}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Live employment switches */}
                        <div className="pt-3 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-stone-500 font-semibold block">Active corporate employment?</span>
                            <div className="flex space-x-4">
                              <label className="flex items-center space-x-2 cursor-pointer text-xs font-mono">
                                <input type="radio" checked={wasEmployed === 'yes'} onChange={() => setWasEmployed('yes')} className="accent-stone-800 w-4 h-4" />
                                <span>YES, ACTIVE EMPLOYEE</span>
                              </label>
                              <label className="flex items-center space-x-2 cursor-pointer text-xs font-mono">
                                <input type="radio" checked={wasEmployed === 'no'} onChange={() => setWasEmployed('no')} className="accent-stone-800 w-4 h-4" />
                                <span>NO / RETIRED</span>
                              </label>
                            </div>
                          </div>

                          {wasEmployed === 'yes' && (
                            <div className="p-3 bg-stone-50 border border-stone-200/60 rounded-xl space-y-2">
                              <div>
                                <label className="text-[9px] font-mono uppercase text-stone-500">Employer Name</label>
                                <input 
                                  type="text" 
                                  value={employerName}
                                  onChange={(e) => setEmployerName(e.target.value)}
                                  placeholder="e.g., Infosys Pvt Ltd"
                                  className="w-full bg-white border border-stone-200 rounded-lg px-2.5 py-1 text-xs outline-none focus:border-stone-800"
                                />
                              </div>
                              <div className="flex space-x-3 pt-1">
                                <label className="flex items-center space-x-1.5 cursor-pointer text-[11px] text-stone-600">
                                  <input type="checkbox" checked={hasEpf === 'yes'} onChange={(e) => setHasEpf(e.target.checked ? 'yes' : 'no')} className="accent-stone-800" />
                                  <span>Has EPF Account</span>
                                </label>
                                <label className="flex items-center space-x-1.5 cursor-pointer text-[11px] text-stone-600">
                                  <input type="checkbox" checked={hasPension === 'yes'} onChange={(e) => setHasPension(e.target.checked ? 'yes' : 'no')} className="accent-stone-800" />
                                  <span>Has Pension Setup</span>
                                </label>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* LIC term cover policies */}
                        <div className="pt-3 border-t border-stone-100 space-y-2">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-stone-500 font-semibold block">Life Insurance (LIC / Term cover)</span>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <button
                              type="button"
                              onClick={() => setHasLic('yes-known')}
                              className={`p-2.5 rounded-lg border font-mono text-xs text-left transition-all ${hasLic === 'yes-known' ? 'bg-stone-800 border-stone-800 text-stone-100 font-bold' : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'}`}
                            >
                              Yes, policy known
                            </button>
                            <button
                              type="button"
                              onClick={() => setHasLic('yes-unknown')}
                              className={`p-2.5 rounded-lg border font-mono text-xs text-left transition-all ${hasLic === 'yes-unknown' ? 'bg-stone-800 border-stone-800 text-stone-100 font-bold' : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'}`}
                            >
                              Yes, mislaid (need trace)
                            </button>
                            <button
                              type="button"
                              onClick={() => setHasLic('no')}
                              className={`p-2.5 rounded-lg border font-mono text-xs text-left transition-all ${hasLic === 'no' ? 'bg-stone-800 border-stone-800 text-stone-100 font-bold' : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'}`}
                            >
                              No term policies
                            </button>
                          </div>
                        </div>

                        {/* Property, Vehicls and Rentals */}
                        <div className="pt-3 border-t border-stone-100 grid grid-cols-3 gap-3">
                          <label className="flex items-start space-x-2 cursor-pointer p-2 bg-stone-50 hover:bg-stone-100/50 rounded-lg border border-stone-200/50">
                            <input type="checkbox" checked={hasProperty === 'yes'} onChange={(e) => setHasProperty(e.target.checked ? 'yes' : 'no')} className="accent-stone-800 mt-0.5" />
                            <div className="leading-tight">
                              <span className="text-xs font-semibold block text-stone-800">Real Estate</span>
                              <span className="text-[10px] text-stone-500">Houses, land title</span>
                            </div>
                          </label>

                          <label className="flex items-start space-x-2 cursor-pointer p-2 bg-stone-50 hover:bg-stone-100/50 rounded-lg border border-stone-200/50">
                            <input type="checkbox" checked={hasRentalProperty === 'yes'} onChange={(e) => setHasRentalProperty(e.target.checked ? 'yes' : 'no')} className="accent-stone-800 mt-0.5" />
                            <div className="leading-tight">
                              <span className="text-xs font-semibold block text-stone-800">Rental Bills</span>
                              <span className="text-[10px] text-stone-500">Sub-lease income</span>
                            </div>
                          </label>

                          <label className="flex items-start space-x-2 cursor-pointer p-2 bg-stone-50 hover:bg-stone-100/50 rounded-lg border border-stone-200/50">
                            <input type="checkbox" checked={hasVehicle === 'yes'} onChange={(e) => setHasVehicle(e.target.checked ? 'yes' : 'no')} className="accent-stone-800 mt-0.5" />
                            <div className="leading-tight">
                              <span className="text-xs font-semibold block text-stone-800">Vehicle</span>
                              <span className="text-[10px] text-stone-500">Car / scooter title</span>
                            </div>
                          </label>
                        </div>

                        {/* Weekly optional reminders */}
                        <div className="pt-3 border-t border-stone-100 space-y-1">
                          <label className="text-[10px] font-mono uppercase tracking-wider text-stone-500 font-semibold block">Optional Email (Sends weekly report summary)</label>
                          <input 
                            type="email" 
                            value={reminderEmail} 
                            onChange={(e) => setReminderEmail(e.target.value)}
                            placeholder="family@example.com"
                            className="w-full max-w-sm border border-stone-200 bg-stone-50/30 rounded-xl px-3 py-2 text-xs outline-none focus:border-stone-800 focus:bg-white"
                          />
                        </div>
                      </div>

                      {/* Controls footer */}
                      <div className="flex justify-between items-center pt-6 border-t border-stone-100">
                        <button 
                          type="button" 
                          onClick={() => setStep(1)} 
                          className="py-2.5 px-4 rounded-xl border border-stone-200 text-xs font-mono uppercase font-semibold text-stone-600 hover:bg-stone-50 hover:text-stone-900 transition-colors"
                        >
                          Back to Upload
                        </button>

                        <button 
                          type="submit" 
                          className="py-3 px-6 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-xl font-serif font-bold text-sm flex items-center space-x-2 shadow-sm transition-all hover:translate-x-0.5"
                        >
                          <span>Generate Bereavement Plan</span>
                          <ChevronRight className="w-4 h-4 text-stone-300" />
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>

              {/* Right Side: Live "Bureaucracy Helper" Blueprints Widget */}
              <div className="lg:col-span-12 xl:col-span-5 bg-stone-50/50 p-6 sm:p-8 flex flex-col justify-between">
                
                <div className="space-y-6">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-stone-400 font-bold block">Live Plan Assistant</span>
                    <h3 className="font-serif text-lg font-bold text-stone-900">Customized GriefGuide Graph</h3>
                    <p className="text-xs text-stone-500">
                      As you modify options, we dynamically drop unnecessary tasks, adjusting the chronological timeline of visit sequences.
                    </p>
                  </div>

                  {/* Estimated task stats card */}
                  <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4">
                    <div className="flex justify-between items-center border-b border-stone-100 pb-3">
                      <div>
                        <span className="text-[10px] font-mono uppercase block text-stone-400">Survival Steps Required</span>
                        <div className="flex items-baseline space-x-1">
                          <span className="text-3xl font-serif font-extrabold text-emerald-800 animate-pulse">{previewStats.estimatedTasks}</span>
                          <span className="text-xs font-mono text-stone-500">of 73 default</span>
                        </div>
                      </div>
                      <div className="py-1 px-2.5 bg-emerald-50 rounded text-[11px] font-mono text-emerald-800 font-bold border border-emerald-100">
                        -{73 - previewStats.estimatedTasks} steps saved
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[10px] font-mono uppercase font-bold text-stone-400 block">Dynamic Adjustments</span>
                      {previewStats.highlights.length > 0 ? (
                        <div className="space-y-2 h-[150px] overflow-y-auto pr-1">
                          {previewStats.highlights.map((hlt, idx) => (
                            <motion.div 
                              key={hlt}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.3 }}
                              className="text-xs flex items-start space-x-2 text-stone-700"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 flex-shrink-0" />
                              <span>{hlt}</span>
                            </motion.div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-stone-400 italic">Complete deceased core parameters to trigger plan customization.</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Helpful quote for the user */}
                <div className="mt-8 p-4 bg-orange-50/40 rounded-xl border border-orange-100/80 space-y-1">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-amber-800 flex items-center gap-1 font-bold">
                    <Compass className="w-3 h-3 text-amber-700" strokeWidth={3} />
                    <span>Mindful Note</span>
                  </span>
                  <p className="text-xs italic text-stone-600">
                    "Take your time. This helper application saves your state, meaning you can stop and resume whenever you're ready over the next 90 days."
                  </p>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* --- ROUTE B: PLAN DASHBOARD & TIMELINE --- */}
        {plan && !isLoading && (
          <div className="space-y-6">
            
            {/* Compassionate Quote & Insight Alert */}
            <div className="bg-gradient-to-r from-stone-900 to-stone-800 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden border border-stone-800">
              <div className="absolute right-0 bottom-0 opacity-10 translate-x-4 translate-y-4 pointer-events-none">
                <Compass className="w-48 h-48 text-stone-100" />
              </div>

              <div className="space-y-2 flex-1 max-w-3xl">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-900">Weekly Reflection</span>
                  <span className="text-xs text-stone-400 font-mono">Assisting family transitions</span>
                </div>
                <h3 className="font-serif italic text-base sm:text-lg text-stone-100 leading-relaxed">
                  "{randomQuote}"
                </h3>
              </div>

              <div className="flex items-center space-x-3 flex-shrink-0 self-end md:self-center">
                <button 
                  onClick={() => setIsDocsCabinetOpen(true)}
                  className="py-2.5 px-4 bg-emerald-700 hover:bg-emerald-600 text-stone-100 font-mono text-xs font-bold rounded-xl shadow-sm transition-all flex items-center space-x-1.5"
                >
                  <FolderOpen className="w-4 h-4 text-stone-100" />
                  <span>Documents Cabinet ({collectedDocsCount}/{aggregatedDocs.length})</span>
                </button>
              </div>
            </div>

            {/* Dashboard Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* LEFT COLUMN: ACTIVE ESTATE SUMMARY PANEL */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Profile Information Block */}
                <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-6 shadow-xs relative">
                  <div>
                    <span className="text-[10px] block font-mono text-emerald-800 tracking-widest uppercase font-bold">Active Demise Log</span>
                    <h2 className="font-serif text-3xl font-bold tracking-tight text-stone-900 mt-1">{plan.deceased_name}</h2>
                    
                    <div className="space-y-1.5 mt-4">
                      <div className="flex items-center space-x-2.5 text-xs text-stone-600 font-mono">
                        <Calendar className="w-4 h-4 text-stone-400" />
                        <span>Demise Date: {new Date(plan.date_of_death).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                      </div>
                      <div className="flex items-center space-x-2.5 text-xs text-stone-600 font-mono">
                        <MapPin className="w-4 h-4 text-stone-400" />
                        <span>Jurisdiction: {plan.state_of_residence}</span>
                      </div>
                      {plan.death_cert_number && (
                        <div className="flex items-center space-x-2.5 text-xs text-stone-600 font-mono">
                          <FileText className="w-4 h-4 text-stone-400" />
                          <span>Cert Number: {plan.death_cert_number}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Gorgeous Circular Metrics Progress bar */}
                  <div id="progress-indicator" className="pt-5 border-t border-stone-100 flex items-center space-x-4">
                    <div className="relative w-20 h-20 flex items-center justify-center flex-shrink-0 bg-stone-50 rounded-full border border-stone-100 shadow-3xs">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="40" cy="40" r="34" stroke="#F5F5F4" strokeWidth="4" fill="none" />
                        <circle 
                          cx="40" 
                          cy="40" 
                          r="34" 
                          stroke="#065f46" /* Deep emerald-800 */
                          strokeWidth="5" 
                          fill="none" 
                          strokeDasharray="213" 
                          strokeDashoffset={213 - (2.13 * pStats.pct)} 
                          strokeLinecap="round"
                          className="transition-all duration-500 ease-out"
                        />
                      </svg>
                      <span className="absolute text-sm font-mono font-bold text-[#065f46]">{pStats.pct}%</span>
                    </div>

                    <div className="space-y-0.5">
                      <h4 className="font-serif text-lg font-bold text-stone-900 leading-tight">
                        {pStats.completed} of {pStats.totals} Solved
                      </h4>
                      <p className="text-xs text-stone-500">Tasks checked off of total active requirements.</p>
                    </div>
                  </div>

                  {/* AI helper narrative generated dynamically */}
                  {plan.summary_text && (
                    <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100/80 space-y-1.5">
                      <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-emerald-800 block">AI Summary Overview</span>
                      <p className="text-xs italic leading-relaxed text-emerald-900 whitespace-pre-line">
                        "{plan.summary_text}"
                      </p>
                    </div>
                  )}

                  {/* Subscribe form to updates */}
                  <div className="pt-5 border-t border-stone-100 space-y-3">
                    <div className="leading-tight">
                      <h4 className="font-semibold text-xs text-stone-800 uppercase tracking-wider font-mono flex items-center space-x-1.5">
                        <Mail className="w-4 h-4 text-emerald-700" />
                        <span>Weekly Progress Briefing</span>
                      </h4>
                      <p className="text-[11px] text-stone-500 mt-1">Receive a weekly digest of task deadlines, outstanding original cards, and portal contacts directly in your inbox.</p>
                    </div>

                    <form onSubmit={handleWeeklySubscribe} className="space-y-2">
                      <input 
                        type="email" 
                        required
                        value={subscribingEmail}
                        onChange={(e) => setSubscribingEmail(e.target.value)}
                        placeholder="family@example.com" 
                        className="w-full border border-stone-200 bg-stone-50/50 rounded-xl px-3 py-2 text-xs outline-none focus:bg-white focus:border-stone-800"
                      />
                      <button 
                        type="submit" 
                        className="w-full py-2 bg-stone-900 hover:bg-stone-800 text-stone-100 font-mono text-xs font-semibold rounded-xl uppercase tracking-wider transition-all shadow-3xs"
                      >
                        Set email digests
                      </button>
                      {subscribeStatus && <span className="text-[11px] block text-center font-mono mt-1 text-emerald-800 font-medium">{subscribeStatus}</span>}
                    </form>
                  </div>
                </div>

                {/* Back Link Button */}
                <button 
                  type="button" 
                  onClick={() => { window.location.hash = ''; }}
                  className="w-full py-3 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-mono text-stone-500 font-semibold uppercase flex items-center justify-center space-x-1.5 shadow-2xs transition-all"
                >
                  <ArrowLeft className="w-4 h-4 text-stone-400" />
                  <span>Configure another estate plan</span>
                </button>
              </div>

              {/* RIGHT MAIN TIMELINE ACCORDION & FILTERS */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Search & Categories filtering panel */}
                <div className="p-5 bg-white rounded-2xl border border-stone-200 shadow-2xs space-y-4">
                  
                  {/* Title indicators */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-stone-900">Custom Chronological Roadmap</h3>
                      <p className="text-xs text-stone-500 mt-0.5">Filter tasks on-the-fly to locate specific files.</p>
                    </div>
                    <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-stone-100 text-stone-700 font-semibold border border-stone-200/50 self-start sm:self-auto">
                      {pStats.totals} Active Items
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    {/* Search Field */}
                    <div className="md:col-span-7 relative">
                      <Search className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
                      <input 
                        type="text" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search tasks, documents or portal departments..."
                        className="w-full md:text-sm text-xs pl-9 pr-4 py-2 bg-stone-50 hover:bg-stone-100/40 rounded-xl border border-stone-200/60 focus:border-stone-800 focus:bg-white outline-none transition-all"
                      />
                    </div>

                    {/* Category Selector */}
                    <div className="md:col-span-5">
                      <select 
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full md:text-sm text-xs px-3.5 py-2 bg-stone-200/25 rounded-xl border border-stone-200/60 focus:border-stone-800 focus:bg-white outline-none transition-all"
                      >
                        {CATEGORIES.map(cat => (
                          <option key={cat.value} value={cat.value}>{cat.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Timeline Weeks cards mapping */}
                <div className="space-y-4">
                  {Object.keys(tasksByWeek).map(Number).sort((a,b)=>a-b).map(weekNum => {
                    const originalItems = tasksByWeek[weekNum] || [];
                    
                    // Filter items on current week dynamically based on search and category
                    const items = originalItems.filter(task => {
                      const nameMatch = task.name.toLowerCase().includes(searchQuery.toLowerCase());
                      const notesMatch = task.notes && task.notes.toLowerCase().includes(searchQuery.toLowerCase());
                      const docMatch = task.documents && task.documents.some((d: any) => d.name.toLowerCase().includes(searchQuery.toLowerCase()));
                      const catMatch = selectedCategory === 'all' || task.category === selectedCategory;
                      return (nameMatch || notesMatch || docMatch) && catMatch;
                    });

                    // Skip displaying week if filter yields zero items
                    if (items.length === 0) return null;

                    const resolvedCount = items.filter(t => t.status === 'done').length;
                    const isExpanded = expandedWeeks[weekNum] || false;
                    const percentageWeek = Math.round((resolvedCount / items.length) * 100);

                    return (
                      <div key={weekNum} className="bg-white rounded-2xl border border-stone-200 shadow-2xs overflow-hidden">
                        
                        {/* Week Accordion Header */}
                        <div 
                          onClick={() => setExpandedWeeks(prev => ({ ...prev, [weekNum]: !isExpanded }))}
                          className="p-5 flex items-center justify-between bg-stone-50/50 border-b border-stone-200/60 cursor-pointer hover:bg-stone-50 transition-all select-none"
                        >
                          <div className="flex items-center space-x-4">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-mono font-bold ${
                              resolvedCount === items.length ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/60' : 'bg-white border border-stone-200 text-stone-800'
                            }`}>
                              W{weekNum}
                            </div>
                            
                            <div>
                              <h4 className="font-serif text-base font-bold text-stone-900">
                                Week {weekNum} · {weekNum === 1 ? 'Immediate Priorities' : `Day ${weekNum * 7}`}
                              </h4>
                              
                              <div className="flex items-center space-x-2 mt-0.5">
                                <span className="text-[10px] text-stone-500 font-mono uppercase">
                                  {items.length} checklist items
                                </span>
                                <span className="text-stone-300 font-serif text-[10px]">·</span>
                                <span className="text-[10px] text-emerald-800 font-mono font-semibold">
                                  {resolvedCount} completed
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-3">
                            {/* Small progress meter pill */}
                            <div className="hidden sm:inline-block w-24 h-1.5 bg-stone-200 rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-800 rounded-full transition-all duration-300" style={{ width: `${percentageWeek}%` }} />
                            </div>
                            <ChevronDown className={`w-5 h-5 text-stone-400 transform transition-all duration-300 ${isExpanded ? 'rotate-180 text-stone-800' : ''}`} />
                          </div>
                        </div>

                        {/* Accordion task nodes list */}
                        {isExpanded && (
                          <div className="divide-y divide-stone-100">
                            {items.map(task => {
                              const catTheme = getCategoryTheme(task.category);
                              const stateTheme = STATE_TERMINOLOGY[plan.state_of_residence] || STATE_TERMINOLOGY['default'];
                              
                              // Terminology override maps
                              let displayTaskName = task.name;
                              if (task.slug.includes('legal-heir-cert')) {
                                displayTaskName = `Apply for ${stateTheme.heirCertName}`;
                              } else if (task.slug.includes('property-mutation')) {
                                displayTaskName = stateTheme.pattaName;
                              }

                              const totalDocuments = task.documents ? task.documents.length : 0;

                              return (
                                <div key={task.slug} className={`p-5 transition-all flex flex-col md:flex-row md:items-start justify-between gap-4 group ${task.status === 'done' ? 'bg-stone-50/20' : 'hover:bg-amber-50/10'}`}>
                                  
                                  {/* Title and details block */}
                                  <div className="flex items-start space-x-4 flex-1">
                                    
                                    {/* Action checklist box */}
                                    <button 
                                      onClick={() => handleToggleTaskStatus(task, task.status)}
                                      className={`w-5 h-5 rounded-md border mt-0.5 flex-shrink-0 flex items-center justify-center transition-all ${
                                        task.status === 'done' 
                                          ? 'bg-emerald-800 border-emerald-800 text-stone-100 shadow-3xs' 
                                          : 'bg-white border-stone-200 group-hover:border-stone-500'
                                      }`}
                                    >
                                      {task.status === 'done' && <Check className="w-3.5 h-3.5 text-stone-100" strokeWidth={3} />}
                                    </button>

                                    <div className="space-y-1.5">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className={`text-[9px] font-mono uppercase tracking-wide px-2 py-0.5 rounded-full border ${catTheme.bg}`}>
                                          {catTheme.label}
                                        </span>
                                      </div>

                                      <h5 
                                        onClick={() => {
                                          setSelectedTask(task);
                                          setManualNoteText(task.user_notes || '');
                                        }}
                                        className={`font-serif text-[15px] sm:text-base font-bold cursor-pointer hover:text-emerald-800 decoration-1 transition-all ${
                                          task.status === 'done' ? 'line-through text-stone-400' : 'text-stone-900 group-hover:text-emerald-800'
                                        }`}
                                      >
                                        {displayTaskName}
                                      </h5>

                                      {/* Documents tags list */}
                                      {totalDocuments > 0 && (
                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                          {task.documents.slice(0, 3).map((doc: any, idx: number) => {
                                            const isDocCollected = collectedDocs.includes(doc.name);
                                            return (
                                              <span 
                                                key={idx}
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  handleToggleDocCollected(doc.name);
                                                }}
                                                className={`text-[10px] font-mono cursor-pointer border py-0.5 px-2 rounded-lg transition-all flex items-center gap-1 hover:border-stone-500 ${
                                                  isDocCollected 
                                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-semibold' 
                                                    : 'bg-stone-50 border-stone-200 text-stone-500'
                                                }`}
                                              >
                                                {isDocCollected ? "✔ " : ""}{doc.name} {doc.copies > 1 ? `(x${doc.copies})` : ''}
                                              </span>
                                            );
                                          })}
                                          {totalDocuments > 3 && (
                                            <span className="text-[10px] font-mono text-stone-400 py-0.5 bg-stone-100 px-1.5 rounded-lg border border-stone-200/30">
                                              +{totalDocuments - 3} more file obligations
                                            </span>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  {/* Actions block list */}
                                  <div className="flex items-center space-x-2 self-start md:self-center pl-9 md:pl-0 flex-shrink-0">
                                    {task.has_letter && (
                                      <button 
                                        onClick={() => handleDraftLetter(task.slug)}
                                        className="py-1.5 px-3 rounded-lg border border-emerald-700/30 bg-emerald-50/50 hover:bg-emerald-800 hover:text-stone-100 font-mono text-xs text-emerald-800 flex items-center space-x-1 transition-all shadow-3xs"
                                      >
                                        <FileText className="w-3.5 h-3.5" />
                                        <span>Draft Letter</span>
                                      </button>
                                    )}

                                    <button 
                                      onClick={() => {
                                        setSelectedTask(task);
                                        setManualNoteText(task.user_notes || '');
                                      }}
                                      className="py-1.5 px-3 rounded-lg border border-stone-200 bg-white hover:border-stone-500 font-mono text-xs text-stone-600 font-medium transition-all shadow-3xs"
                                    >
                                      View Setup Guide
                                    </button>
                                  </div>

                                </div>
                              );
                            })}
                          </div>
                        )}

                      </div>
                    );
                  })}
                </div>

              </div>

            </div>

          </div>
        )}

      </main>

      {/* 4. MODAL: DRAFT PRINT TEXT SCREEN IN PHYSICAL PAGE EMBODIED THEME */}
      <AnimatePresence>
        {isLetterModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsLetterModalOpen(false)}
              className="absolute inset-0 bg-stone-900/60 backdrop-blur-xs"
            />

            {/* Letter Frame card */}
            <motion.div 
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="bg-white rounded-2xl border border-stone-200 max-w-3xl w-full max-h-[90vh] flex flex-col relative z-10 shadow-2xl overflow-hidden"
            >
              
              {/* Material Letter head style title */}
              <div className="p-5 border-b border-stone-200 bg-stone-50 flex justify-between items-center">
                <div>
                  <h4 className="font-serif text-lg font-bold text-stone-950 flex items-center gap-1.5">
                    <Sparkles className="w-5 h-5 text-amber-600" />
                    <span>Compassionate Letter Drafting</span>
                  </h4>
                  <p className="text-xs text-stone-500 font-mono">Streamed live via Gemini 3.5-Flash</p>
                </div>

                <button 
                  onClick={() => setIsLetterModalOpen(false)}
                  className="py-1 px-3 border border-stone-200 rounded-lg hover:bg-white text-xs font-mono font-semibold"
                >
                  Dismiss Letter
                </button>
              </div>

              {/* Physical Sheet emulation view */}
              <div className="flex-1 p-6 overflow-y-auto bg-stone-100/60 border-b border-stone-200 flex justify-center">
                <div className="bg-white max-w-2xl w-full p-8 sm:p-12 shadow-md border border-stone-200/80 rounded-sm relative selection:bg-amber-100 min-h-[500px]">
                  
                  {/* Watermark header */}
                  <div className="text-center pb-6 mb-6 border-b border-stone-100 font-serif">
                    <h5 className="text-stone-400 font-bold uppercase tracking-widest text-[11px] font-mono mb-1">OFFICIAL CORRESPONDENCE DRAFT</h5>
                    <p className="text-[10px] text-stone-400 font-mono italic">Respecting Demise Administrative Formalities</p>
                  </div>

                  {draftedLetterText ? (
                    <div className="text-sm text-stone-800 font-serif whitespace-pre-wrap leading-relaxed text-left">
                      {draftedLetterText}
                      {isDraftingLetter && <span className="animate-ping font-mono font-black text-emerald-800 inline-block h-3 w-1.5 ml-1 bg-emerald-800" />}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-24 space-y-4">
                      <div className="relative w-12 h-12 flex items-center justify-center">
                        <span className="absolute inset-0 rounded-full border-2 border-emerald-700/20 animate-spin border-t-emerald-800" />
                      </div>
                      <span className="text-xs font-mono text-stone-500 animate-pulse">Initializing legal draft sequence...</span>
                    </div>
                  )}

                </div>
              </div>

              {/* Dialog Actions row */}
              <div className="p-4 bg-stone-50 flex justify-between items-center border-t border-stone-100">
                <span className="text-xs text-stone-500 font-mono">
                  {isDraftingLetter ? "✍ AI model drafting print copy..." : "✔ Draft completed safely"}
                </span>

                <div className="flex space-x-2">
                  <button 
                    disabled={isDraftingLetter}
                    onClick={() => {
                      navigator.clipboard.writeText(draftedLetterText);
                      setCopySuccess(true);
                      setTimeout(() => setCopySuccess(false), 2000);
                    }}
                    className={`py-2 px-5 font-mono text-xs rounded-lg border flex items-center space-x-1.5 transition-all shadow-3xs ${
                      isDraftingLetter 
                        ? 'opacity-50 cursor-not-allowed bg-stone-100 border-stone-200 text-stone-400'
                        : 'bg-stone-900 text-stone-100 border-stone-900 hover:bg-stone-800'
                    }`}
                  >
                    <Copy className="w-3.5 h-3.5 text-stone-300" />
                    <span>{copySuccess ? "Copied Letter Text!" : "Copy Draft"}</span>
                  </button>

                  <button 
                    onClick={() => setIsLetterModalOpen(false)}
                    className="py-2 px-4 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-mono font-semibold"
                  >
                    Close
                  </button>
                </div>
              </div>

            </motion.div>

          </div>
        )}
      </AnimatePresence>

      {/* 5. DRAWER SLIDEOUT DETAILED PANEL: INDIVIDUAL TASK GUIDE */}
      <AnimatePresence>
        {selectedTask && (
          <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
            
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                handleSaveNotes();
                setSelectedTask(null);
              }}
              className="absolute inset-0 bg-stone-900/40 backdrop-blur-xs"
            />

            {/* Panel */}
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 24, stiffness: 220 }}
              className="relative w-full max-w-xl bg-white h-full shadow-2xl flex flex-col z-10"
            >
              
              {/* Drawer Header info */}
              <div className="p-6 border-b border-stone-100 flex items-start justify-between bg-stone-50">
                <div className="space-y-1 pr-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-[9px] font-mono uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-100 px-2 py-0.5 rounded-full font-bold">
                      {getCategoryTheme(selectedTask.category).label}
                    </span>
                    <span className="text-xs text-stone-400 font-mono">Suggested for Week {selectedTask.assigned_week}</span>
                  </div>

                  <h3 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-stone-950 mt-1.5">
                    {selectedTask.slug.includes('legal-heir-cert') 
                      ? `Apply for ${STATE_TERMINOLOGY[plan?.state_of_residence || 'default'].heirCertName}`
                      : selectedTask.slug.includes('property-mutation')
                        ? STATE_TERMINOLOGY[plan?.state_of_residence || 'default'].pattaName
                        : selectedTask.name
                    }
                  </h3>
                </div>

                <button 
                  onClick={() => {
                    handleSaveNotes();
                    setSelectedTask(null);
                  }}
                  className="py-1 px-2.5 border border-stone-200 bg-white rounded-lg hover:bg-stone-50 text-xs font-mono font-semibold"
                >
                  Close Guide
                </button>
              </div>

              {/* Scrollable details form blocks */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* suggested limit & timeline state */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/50 space-y-0.5">
                    <span className="text-[10px] font-mono text-stone-400 uppercase tracking-wider font-bold">SUGGESTED LIMIT</span>
                    <span className="text-xs sm:text-sm font-semibold text-stone-800 flex items-center space-x-1.5">
                      <Clock className="w-4 h-4 text-emerald-800" />
                      <span>{new Date(selectedTask.due_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                    </span>
                  </div>

                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/50 space-y-0.5">
                    <span className="text-[10px] font-mono text-stone-400 uppercase tracking-wider font-bold">TASK STATUS</span>
                    <button 
                      onClick={() => handleToggleTaskStatus(selectedTask, selectedTask.status)}
                      className={`text-[10px] mt-1 w-full text-center py-1 rounded-lg font-bold font-mono uppercase tracking-wider border ${
                        selectedTask.status === 'done' 
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                          : 'bg-white border-stone-200 text-amber-850'
                      }`}
                    >
                      {selectedTask.status === 'done' ? 'Completed ✔' : 'Mark Completed'}
                    </button>
                  </div>
                </div>

                {/* Where to file */}
                {selectedTask.where_to_go && (
                  <div className="space-y-1.5 p-4 bg-orange-50/20 border border-stone-200 rounded-xl">
                    <h4 className="font-serif text-sm font-bold text-stone-900 uppercase tracking-wider font-mono flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-amber-700" />
                      <span>Filing location details</span>
                    </h4>
                    <p className="text-xs sm:text-sm text-stone-700">{selectedTask.where_to_go}</p>
                    
                    {selectedTask.portal_url && (
                      <a 
                        href={selectedTask.portal_url} 
                        target="_blank" 
                        rel="referrer" 
                        className="inline-flex items-center space-x-1.5 text-xs text-emerald-800 font-mono font-semibold underline hover:text-emerald-950 pt-1"
                      >
                        <span>Access Government/Bank Portal</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}

                {/* Documents cabinet checks */}
                {selectedTask.documents && selectedTask.documents.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="font-serif text-base font-bold text-stone-900">Required originals to collect</h4>
                    <p className="text-xs text-stone-500">
                      Check each original certificate once placed in your physical master envelope:
                    </p>
                    
                    <div className="space-y-2">
                      {selectedTask.documents.map((doc: any, idx: number) => {
                        const isDocCollected = collectedDocs.includes(doc.name);
                        return (
                          <div 
                            key={idx} 
                            onClick={() => handleToggleDocCollected(doc.name)}
                            className={`p-3 border rounded-xl flex items-center justify-between text-xs cursor-pointer transition-all ${
                              isDocCollected 
                                ? 'bg-emerald-50/45 border-emerald-300 text-emerald-900 font-medium' 
                                : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                            }`}
                          >
                            <span className="flex items-center space-x-2">
                              <span className={`w-4 h-4 rounded border flex items-center justify-center ${isDocCollected ? 'bg-emerald-800 border-emerald-700 text-stone-100' : 'bg-white border-stone-300'}`}>
                                {isDocCollected && <Check className="w-3 h-3" strokeWidth={3} />}
                              </span>
                              <span>{doc.name}</span>
                            </span>
                            <span className="font-mono text-[10px] bg-white border border-stone-200 px-2 py-0.5 rounded text-stone-500">
                              {doc.copies} {doc.copies > 1 ? 'copies needed' : 'copy'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Bureaucracy guidelines */}
                {selectedTask.notes && (
                  <div className="space-y-1.5 p-4 bg-stone-50 border border-stone-200 rounded-xl">
                    <h5 className="text-stone-800 font-bold text-xs uppercase tracking-wider font-mono flex items-center gap-1">
                      <Info className="w-3.5 h-3.5 text-stone-500" />
                      <span>Procedural advice</span>
                    </h5>
                    <p className="text-xs text-stone-600 leading-relaxed whitespace-pre-wrap font-sans">{selectedTask.notes}</p>
                  </div>
                )}

                {/* Notepad Autosave Notepad */}
                <div className="space-y-2 pt-4 border-t border-stone-100">
                  <h4 className="font-serif text-[15px] sm:text-base font-bold text-stone-900">My personal notepad</h4>
                  <p className="text-xs text-stone-500">Keep application IDs, official names, visit reviews, or contact numbers here. Saves instantly on blur.</p>
                  <textarea 
                    value={manualNoteText}
                    onChange={(e) => setManualNoteText(e.target.value)}
                    onBlur={handleSaveNotes}
                    placeholder="e.g. Visited Tehsildar Office on Monday. Met with Sh. Ramesh, handed over application. Expected pickup on Thursday. Application tracking number is: TN918341..."
                    rows={4}
                    className="w-full text-xs sm:text-sm border border-stone-200 focus:border-stone-800 focus:bg-white rounded-xl p-3 outline-none"
                  />
                  <div className="text-[10px] text-stone-400 font-mono text-right">Click guide content or tap back to trigger autosaving.</div>
                </div>

              </div>

              {/* Drawer slide footer */}
              <div className="p-6 border-t border-stone-100 bg-stone-50 flex items-center space-x-3">
                {selectedTask.has_letter && (
                  <button 
                    onClick={() => handleDraftLetter(selectedTask.slug)}
                    className="flex-1 py-3 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-xl font-mono text-xs font-semibold tracking-wide flex items-center justify-center space-x-2 transition-all shadow-3xs"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Create Official Letter Draft</span>
                  </button>
                )}

                <button 
                  onClick={() => {
                    handleSaveNotes();
                    setSelectedTask(null);
                  }}
                  className="py-3 px-6 border border-stone-200 bg-white hover:bg-stone-50 rounded-xl font-mono text-xs text-stone-800 font-semibold"
                >
                  Close
                </button>
              </div>

            </motion.div>

          </div>
        )}
      </AnimatePresence>

      {/* 6. DRAWER MODAL: REASSURING FULL DOCUMENTS CABINET INVENTORY */}
      <AnimatePresence>
        {isDocsCabinetOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDocsCabinetOpen(false)}
              className="absolute inset-0 bg-stone-900/45 backdrop-blur-xs"
            />

            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 24, stiffness: 220 }}
              className="relative w-full max-w-xl bg-white h-full shadow-2xl flex flex-col z-10"
            >
              <div className="p-6 border-b border-stone-100 bg-stone-50 flex justify-between items-center">
                <div>
                  <h3 className="font-serif text-xl font-bold text-stone-950 flex items-center gap-1.5">
                    <FolderOpen className="w-5 h-5 text-emerald-800" />
                    <span>Documents Cabinet Tracker</span>
                  </h3>
                  <p className="text-xs text-stone-500 font-mono">Consolidating originals required for {plan?.deceased_name}</p>
                </div>

                <button 
                  onClick={() => setIsDocsCabinetOpen(false)}
                  className="py-1 px-3 border border-stone-200 bg-white rounded-lg hover:bg-stone-50 text-xs font-mono font-semibold"
                >
                  Close Cabinet
                </button>
              </div>

              {/* Aggregated document lists checklist */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="space-y-1.5">
                  <h4 className="text-sm font-semibold tracking-wide text-stone-800 uppercase font-mono">Physical originals checkoff checklist</h4>
                  <p className="text-xs text-stone-500 leading-relaxed">
                    Indian filing offices require multiple originals and attested photocopies. Prepare a physical container and check these certificates off as you secure them:
                  </p>
                </div>

                {/* Progress bar cabinet */}
                <div className="p-4 bg-emerald-50/40 rounded-xl border border-emerald-100 text-xs flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="font-bold text-emerald-950 block">Cabinet Progress: {collectedDocsCount} of {aggregatedDocs.length} Secured</span>
                    <span className="text-stone-500">Unlocks visit checklist filing loops.</span>
                  </div>
                  <span className="font-mono text-base font-bold text-emerald-800">
                    {aggregatedDocs.length > 0 ? Math.round((collectedDocsCount / aggregatedDocs.length) * 100) : 0}%
                  </span>
                </div>

                <div className="space-y-3 pt-2">
                  {aggregatedDocs.map((doc, idx) => {
                    const isCollected = collectedDocs.includes(doc.name);
                    return (
                      <div 
                        key={idx} 
                        onClick={() => handleToggleDocCollected(doc.name)}
                        className={`p-3 border rounded-xl flex items-start space-x-3 cursor-pointer transition-all ${
                          isCollected 
                            ? 'bg-emerald-50/20 border-emerald-300 text-emerald-950' 
                            : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50/50'
                        }`}
                      >
                        <button className={`w-4 h-4 rounded border mt-0.5 flex-shrink-0 flex items-center justify-center ${isCollected ? 'bg-emerald-800 border-emerald-700 text-stone-100' : 'bg-white border-stone-300'}`}>
                          {isCollected && <Check className="w-3 h-3 text-stone-100" strokeWidth={3} />}
                        </button>

                        <div className="space-y-1 flex-1">
                          <div className="flex justify-between text-xs font-semibold">
                            <span>{doc.name}</span>
                            <span className="font-mono text-[9px] bg-stone-100 border border-stone-200/60 px-1.5 py-0.5 rounded text-stone-500">
                              Min {doc.copies} photocopies
                            </span>
                          </div>

                          <div className="pt-1.5 flex flex-wrap gap-1 leading-none">
                            <span className="text-[9px] uppercase font-mono text-stone-400 font-bold mr-1">Required by:</span>
                            {doc.associatedTasks.slice(0, 3).map((tName, i) => (
                              <span key={i} className="text-[9px] font-sans text-stone-500 bg-stone-100 px-1.5 py-0.5 rounded-sm">
                                {tName}
                              </span>
                            ))}
                            {doc.associatedTasks.length > 3 && (
                              <span className="text-[9px] font-mono text-stone-400 px-1 py-0.5">
                                +{doc.associatedTasks.length - 3} more files
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-6 border-t border-stone-100 bg-stone-50">
                <button 
                  onClick={() => setIsDocsCabinetOpen(false)}
                  className="w-full py-3 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-xl font-mono text-xs font-semibold uppercase tracking-wider transition-all"
                >
                  Conclude check
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FOOTER GENERAL DECLARATION */}
      <footer className="relative z-10 mt-20 border-t border-stone-200/80 py-8 text-center text-xs text-stone-600 max-w-4xl mx-auto px-4 space-y-3">
        <p className="font-serif font-bold text-stone-900 tracking-wide text-sm">GriefGuide Suite</p>
        <p className="font-mono text-[10px] leading-relaxed uppercase tracking-wider text-stone-500 font-semibold">India post-death administrative concierge</p>
        <p className="leading-relaxed text-stone-500">
          Disclaimer: GriefGuide is an administrative assistant tool intended to ease legal burden and bureaucracy during tough family transitions. We compile state tasks, forms, checklists, and letter drafts based on public laws. It is not a substitute for direct government filing offices, certified attorneys, or financial certification.
        </p>
      </footer>

    </div>
  );
}
