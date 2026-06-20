export interface Task {
  slug: string;
  name: string;
  category: 'banking' | 'government' | 'insurance' | 'utilities' | 'property' | 'digital' | 'employer';
  priority_week: number;
  depends_on: string[];
  conditions: {
    requires?: string[];
  };
  documents: {
    name: string;
    copies: number;
    notes?: string;
  }[];
  where_to_go?: string;
  portal_url?: string;
  phone_number?: string;
  letter_template_key?: string | null;
  estimated_days?: number;
  notes?: string;
  is_active: boolean;
}

export interface LetterTemplate {
  key: string;
  name: string;
  system_prompt: string;
  user_prompt_template: string;
  output_format: 'formal' | 'email' | 'application';
}

export interface Profile {
  state: string;
  banks: string[];
  was_employed: boolean;
  employer_name: string | null;
  has_epf: boolean;
  has_pension: boolean;
  has_group_insurance: boolean;
  has_lic: boolean;
  lic_policy_known: boolean;
  has_property: boolean;
  has_rental_property: boolean;
  has_vehicle: boolean;
  reminder_email: string | null;
}

export interface Plan {
  id: string;
  session_id: string;
  deceased_name: string;
  deceased_dob?: string;
  date_of_death: string;
  place_of_death?: string;
  death_cert_number?: string;
  state_of_residence: string;
  profile: Profile;
  summary_text: string | null;
  created_at: string;
  reminder_email?: string | null;
}

export interface PlanTask {
  id: string;
  plan_id: string;
  task_slug: string;
  assigned_week: number;
  due_date: string;
  status: 'pending' | 'in_progress' | 'done' | 'skipped';
  notes: string | null;
  completed_at: string | null;
}

export interface GeneratedLetter {
  id: string;
  plan_task_id: string;
  letter_text: string;
  generated_at: string;
}
