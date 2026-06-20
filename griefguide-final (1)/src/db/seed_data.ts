import { Task, LetterTemplate } from '../types';

export const SEED_TASKS: Task[] = [
  // ROOT TASK
  {
    slug: 'register-death-cert',
    name: 'Register Death & Get Death Certificate',
    category: 'government',
    priority_week: 1,
    depends_on: [],
    conditions: {},
    documents: [
      { name: 'Form 4 or 4A (Cause of death from hospital/doctor)', copies: 1 },
      { name: 'Deceased Aadhaar card', copies: 1 },
      { name: 'Deceased Proof of Residence', copies: 1 },
      { name: 'Ration card of deceased', copies: 1 },
      { name: 'Affidavit stating date and time (if home death)', copies: 1 }
    ],
    where_to_go: 'Municipal Corporation (urban) or Gram Panchayat (rural) / CRS online portal',
    portal_url: 'https://civilregistrationindia.gov.in',
    notes: 'FREE if filed within 21 days. Get at least 10 certified copies, as you will need original/attested copies for almost all other tasks.',
    is_active: true
  },

  // GOVERNMENT IDS
  {
    slug: 'apply-legal-heir-cert',
    name: 'Apply for Legal Heir Certificate',
    category: 'government',
    priority_week: 2,
    depends_on: ['register-death-cert'],
    conditions: {},
    documents: [
      { name: 'Death Certificate', copies: 2 },
      { name: 'Aadhaar of all surviving family members', copies: 1 },
      { name: 'Ration Card of deceased', copies: 1 },
      { name: 'Affidavit on stamp paper (₹20 non-judicial)', copies: 1 },
      { name: 'Passport size photos of applicant', copies: 2 }
    ],
    where_to_go: 'Tehsildar / Tahsildar / SDM office (depending on state)',
    notes: 'Apply in Week 2. This takes 15–30 days and is needed for bank claims, property mutation, pension, and LIC. Delhi: SDM office (edistrict.delhigovt.nic.in). Tamil Nadu: Varisu Certificate. UP: Uttradhikari Praman Patra.',
    is_active: true
  },
  {
    slug: 'aadhaar-deactivation',
    name: 'Aadhaar Deactivation/Reporting of Death',
    category: 'government',
    priority_week: 2,
    depends_on: ['register-death-cert'],
    conditions: {},
    documents: [
      { name: 'Deceased Aadhaar number/card', copies: 1 },
      { name: 'Death Certificate / Registration number', copies: 1 },
      { name: 'Surviving family member Aadhaar (for authorization)', copies: 1 }
    ],
    where_to_go: 'myAadhaar digital portal (or mail/visit UIDAI Regional Office)',
    portal_url: 'https://myaadhaar.uidai.gov.in',
    notes: 'NEW June 2025: Reports can be submitted online across 25 CRS-integrated states. Prevents identity theft and welfare benefit fraud.',
    is_active: true
  },
  {
    slug: 'pan-surrender',
    name: 'PAN Card Surrender & ITR Filing',
    category: 'government',
    priority_week: 3,
    depends_on: ['register-death-cert'],
    conditions: {},
    documents: [
      { name: 'PAN card of deceased', copies: 1 },
      { name: 'Original Death Certificate', copies: 1 },
      { name: 'Legal heir registration approval on IT portal', copies: 1 },
      { name: 'Letter to Jurisdictional Assessing Officer', copies: 1 }
    ],
    where_to_go: 'Jurisdictional Assessing Officer (Income Tax Dept) offline',
    notes: 'IMPORTANT: File the final Income Tax Return (ITR) of the deceased and clear all dues BEFORE surrendering the PAN. Heirs are liable for unpaid dues.',
    is_active: true
  },
  {
    slug: 'voter-id-cancellation',
    name: 'Voter ID Cancellation (Form 7)',
    category: 'government',
    priority_week: 4,
    depends_on: ['register-death-cert'],
    conditions: {},
    documents: [
      { name: 'Deceased Voter ID card', copies: 1 },
      { name: 'Death Certificate', copies: 1 },
      { name: 'Heir ID proof', copies: 1 }
    ],
    where_to_go: 'Electoral Registration Officer (ERO) of constituency or Voters service portal',
    portal_url: 'https://voters.eci.gov.in',
    notes: 'Submit Form 7 online or at local BDO/Tehsil office. ERO processes and removes name within 30 days.',
    is_active: true
  },
  {
    slug: 'passport-surrender',
    name: 'Passport Surrender',
    category: 'government',
    priority_week: 4,
    depends_on: ['register-death-cert'],
    conditions: {},
    documents: [
      { name: 'Deceased Original Passport', copies: 1 },
      { name: 'Death Certificate', copies: 1 },
      { name: 'Surrenderer ID proof', copies: 1 }
    ],
    where_to_go: 'Regional Passport Office (RPO) / Passport Seva Kendra',
    notes: 'Highly recommended to prevent passport reuse & identity theft. Bring a cancellation application letter.',
    is_active: true
  },
  {
    slug: 'ration-card-update',
    name: 'Ration Card Update / Deletion',
    category: 'government',
    priority_week: 4,
    depends_on: ['register-death-cert'],
    conditions: {},
    documents: [
      { name: 'Original Ration Card', copies: 1 },
      { name: 'Death Certificate', copies: 1 },
      { name: 'Aadhaar of remaining members', copies: 1 }
    ],
    where_to_go: 'Local Ration Shop / Taluk Food Inspector',
    notes: 'Deletes the name of deceased member and re-calculates household quotas/allocations.',
    is_active: true
  },

  // BANKING
  {
    slug: 'notify-sbi-branch',
    name: 'Notify SBI & Claim Accounts',
    category: 'banking',
    priority_week: 1,
    depends_on: ['register-death-cert'],
    conditions: {},
    letter_template_key: 'bank-notification',
    documents: [
      { name: 'Original Death Certificate (bank verifies and returns)', copies: 1 },
      { name: 'Nominee Aadhaar + PAN', copies: 1 },
      { name: 'Nominee Cancelled Cheque / Account Details', copies: 1 },
      { name: 'Account passbook/statement of deceased', copies: 1 }
    ],
    where_to_go: 'Any SBI Home Branch (or Central Deceased Claim Settlement Portal)',
    portal_url: 'https://crcf.bank.sbi',
    notes: 'SBI SOP: Claim can be submitted at ANY branch. Under RBI rules, claims must be settled within 15 days of verified document receipt, otherwise ₹5,000/day compensation applies.',
    is_active: true
  },
  {
    slug: 'notify-hdfc-branch',
    name: 'Notify HDFC & Claim Accounts',
    category: 'banking',
    priority_week: 1,
    depends_on: ['register-death-cert'],
    conditions: {},
    letter_template_key: 'bank-notification',
    documents: [
      { name: 'Death Certificate (original seen & verified)', copies: 1 },
      { name: 'Self-attested OVD/ID proof of nominee', copies: 1 },
      { name: 'Claim Form Da-1 / HDFC Deceased Claim Kit', copies: 1 },
      { name: 'Passbook/Cheques of deceased', copies: 1 }
    ],
    where_to_go: 'Any HDFC Bank Branch',
    notes: 'If nominee is overseas, documents must be attested by the Indian Embassy / Notary Public abroad within 90 days of death.',
    is_active: true
  },
  {
    slug: 'notify-icici-branch',
    name: 'Notify ICICI & Claim Accounts',
    category: 'banking',
    priority_week: 1,
    depends_on: ['register-death-cert'],
    conditions: {},
    letter_template_key: 'bank-notification',
    documents: [
      { name: 'Death Certificate copy', copies: 1 },
      { name: 'Nominee ID proof and bank details', copies: 1 },
      { name: 'ICICI Deceased Claim form', copies: 1 }
    ],
    where_to_go: 'Initiate online via ICICI portal or visit branch',
    portal_url: 'https://www.icicibank.com',
    notes: 'Highly digital-forward process. ICICI allows online claim initiation, which reduces desk waiting times upon visiting.',
    is_active: true
  },
  {
    slug: 'notify-pnb-branch',
    name: 'Notify PNB & Claim Accounts',
    category: 'banking',
    priority_week: 1,
    depends_on: ['register-death-cert'],
    conditions: {},
    letter_template_key: 'bank-notification',
    documents: [
      { name: 'Original Death Certificate', copies: 1 },
      { name: 'PNB Claim application kit (attested by Bank Staff)', copies: 1 },
      { name: 'Nominee KYC (PAN + Aadhaar)', copies: 1 }
    ],
    where_to_go: 'Specific home branch where account was opened',
    notes: 'Home branch ONLY. PNB takes 21–30 days and requires heavy physical manual paperwork at the original branch.',
    is_active: true
  },
  {
    slug: 'notify-other-bank',
    name: 'Notify Bank Branch & Claim Accounts (Other)',
    category: 'banking',
    priority_week: 1,
    depends_on: ['register-death-cert'],
    conditions: {},
    letter_template_key: 'bank-notification',
    documents: [
      { name: 'Original Death Certificate', copies: 1 },
      { name: 'Nominee KYC proof', copies: 1 },
      { name: 'Branch-specific claim settlement forms', copies: 1 }
    ],
    where_to_go: 'Deceased home branch',
    notes: 'Download the specific bank’s deceased claim pack from their official website before scheduling your visit.',
    is_active: true
  },
  {
    slug: 'freeze-joint-accounts',
    name: 'Freeze Joint/Individual Auto-Debits',
    category: 'banking',
    priority_week: 1,
    depends_on: ['register-death-cert'],
    conditions: {},
    documents: [
      { name: 'Death Certificate copy', copies: 1 },
      { name: 'Joint account passbook', copies: 1 }
    ],
    where_to_go: 'All associated banks of the deceased',
    notes: 'Prevents auto-debits on loans, memberships, subscriptions, or credit cards from draining remaining balances.',
    is_active: true
  },
  {
    slug: 'claim-bank-fd',
    name: 'Claim Bank Fixed Deposits (FD)',
    category: 'banking',
    priority_week: 3,
    depends_on: ['register-death-cert'], // Fix 5 - depends on register-death-cert, not sbi
    conditions: {},
    documents: [
      { name: 'Death Certificate original', copies: 1 },
      { name: 'Nominee proof of ID', copies: 1 },
      { name: 'Original Fixed Deposit Receipts (FDR) / Certificate', copies: 1 }
    ],
    where_to_go: 'Sponsor bank where FD is locked',
    notes: 'FDs do not automatically transfer or split to nominees without a designated FD claim form submission.',
    is_active: true
  },
  {
    slug: 'claim-bank-locker',
    name: 'Claim Bank Locker Access',
    category: 'banking',
    priority_week: 3,
    depends_on: ['register-death-cert'], // Fix 5 - depends on register-death-cert, not sbi
    conditions: {},
    documents: [
      { name: 'Death Certificate', copies: 1 },
      { name: 'Locker nominee ID proof', copies: 1 },
      { name: 'Original locker key', copies: 1 }
    ],
    where_to_go: 'Specific branch holding the locker',
    notes: 'Process takes place in front of bank officers. Staff + nominee perform a detailed inventory check of items.',
    is_active: true
  },

  // EMPLOYER / PF / PENSION
  {
    slug: 'notify-employer',
    name: 'Notify Employer of Deceased',
    category: 'employer',
    priority_week: 1,
    depends_on: ['register-death-cert'],
    conditions: { requires: ['was_employed'] },
    letter_template_key: 'employer-notification',
    documents: [
      { name: 'Death Certificate copy', copies: 1 },
      { name: 'Employer notification formal letter', copies: 1 },
      { name: 'Nominee bank account cancelled cheque', copies: 1 }
    ],
    where_to_go: 'Employer HR Department',
    notes: 'Formally notifies the employer. Triggers final settlements, salary dues, gratuity calculation, and EPS/EPF transition files.',
    is_active: true
  },
  {
    slug: 'epf-withdrawal',
    name: 'EPF Death Claim Withdrawal (Form 20 + 10D + 5IF)',
    category: 'employer',
    priority_week: 4,
    depends_on: ['notify-employer'],
    conditions: { requires: ['has_epf'] },
    letter_template_key: 'epf-withdrawal',
    documents: [
      { name: 'Death Certificate original', copies: 2 },
      { name: 'Claimant Aadhaar + PAN', copies: 1 },
      { name: 'Cancelled Cheque of Savings account (General)', copies: 1 },
      { name: 'Cancelled Cheque of Pension account (at Nationalized Bank ONLY)', copies: 1 },
      { name: 'Employer attestation signatures on composite death claim pack', copies: 1 }
    ],
    where_to_go: 'Regional EPFO office offline',
    notes: 'OFFLINE ONLY for death claims. Important: Pension account MUST be in a Nationalized Bank (e.g. SBI, PNB, BOB). Co-operatives/Private like HDFC are rejected for pensions. Files 10D (Monthly Pension), 5IF (EDLI Insurance payout up to ₹7 Lakh), and Form 20 (PF balance).',
    is_active: true
  },
  {
    slug: 'gratuity-claim',
    name: 'Gratuity Claim Settlement (Form K)',
    category: 'employer',
    priority_week: 4,
    depends_on: ['notify-employer'],
    conditions: { requires: ['was_employed'] },
    documents: [
      { name: 'Form K (Gratuity Claim application)', copies: 1 },
      { name: 'Death Certificate', copies: 1 },
      { name: 'Legal heir or nominee ID proof', copies: 1 },
      { name: 'Proof of employment tenure', copies: 1 }
    ],
    where_to_go: 'Employer HR / Finance office',
    notes: 'No 5-year employment minimum applies for death! Gratuity is fully payable even if deceased worked only 1 day. Tax-free up to ₹20 lakh.',
    is_active: true
  },
  {
    slug: 'pension-claim',
    name: 'Initiate Family Pension (Bank)',
    category: 'employer',
    priority_week: 4,
    depends_on: ['notify-employer'],
    conditions: { requires: ['has_pension'] },
    documents: [
      { name: 'Death Certificate', copies: 1 },
      { name: 'Deceased Pension Payment Order (PPO)', copies: 1 },
      { name: 'Marriage certificate (for spouse family pension)', copies: 1 },
      { name: 'Spouse/Heir KYC documents', copies: 1 }
    ],
    where_to_go: 'Bank holding the deceased pension account',
    notes: 'Updates status with the disbursement branch, halting deceased pension and transferring family pension allocations.',
    is_active: true
  },
  {
    slug: 'group-insurance-claim',
    name: 'Claim Group Life Insurance (Co. Policy)',
    category: 'insurance',
    priority_week: 3,
    depends_on: ['notify-employer'], // Fix 2
    conditions: { requires: ['was_employed'] },
    documents: [
      { name: 'Death Certificate copy', copies: 2 },
      { name: 'Group Claim form (HR customized)', copies: 1 },
      { name: 'Nominee Aadhaar + PAN', copies: 1 },
      { name: 'Cancelled cheque (nominee account)', copies: 1 },
      { name: 'Appointment letter or employee ID Card', copies: 1 }
    ],
    where_to_go: 'Employer HR/Insurances desk',
    notes: 'Most corporate employers buy term policies (typically ₹5L–₹50L) which cover natural or accidental death during employee service. Consult HR for the specific insurer portal.',
    is_active: true
  },

  // INSURANCE (NON-EMPLOYER)
  {
    slug: 'lic-claim-initiation',
    name: 'LIC Policy Death Claim (Form 3707/3801)',
    category: 'insurance',
    priority_week: 2,
    depends_on: ['register-death-cert'],
    conditions: { requires: ['has_lic'] },
    letter_template_key: 'lic-claim',
    documents: [
      { name: 'LIC Claim Form A / Form 3707', copies: 1 },
      { name: 'Original policy bond document', copies: 1 },
      { name: 'Original Death Certificate (verified)', copies: 1 },
      { name: 'Claimant KYC & NEFT account details (Cancelled Cheque)', copies: 1 }
    ],
    where_to_go: 'Servicing LIC Branch',
    notes: 'Must be submitted within 120 days of death. IRDAI mandate requires settlement within 30 days of clean document receipt. Additional investigation applies if early death (under 3 years of policy creation).',
    is_active: true
  },
  {
    slug: 'lic-policy-trace',
    name: 'Locate Unknown LIC Policy Details',
    category: 'insurance',
    priority_week: 2,
    depends_on: ['register-death-cert'],
    conditions: { requires: ['has_lic'] },
    documents: [
      { name: 'Death Certificate', copies: 1 },
      { name: 'Deceased PAN and Aadhaar', copies: 1 },
      { name: 'Any historical receipts or bank debit logs', copies: 1 }
    ],
    where_to_go: 'Nearest principal LIC branch customer office',
    notes: 'Trace policy numbers using deceased Aadhaar or PAN. TIP: Log into the Deceased Income Tax Portal and check Form 26AS/AIS — premium tax deductions will reveal LIC coordinates and policy IDs.',
    is_active: true
  },
  {
    slug: 'mediclaim-cancellation',
    name: 'Mediclaim / Personal Health Insurance Cancellation',
    category: 'insurance',
    priority_week: 2,
    depends_on: ['register-death-cert'],
    conditions: {},
    letter_template_key: 'utility-cancellation',
    documents: [
      { name: 'Death Certificate', copies: 1 },
      { name: 'Health policy copy', copies: 1 },
      { name: 'Proposer account NEFT details (for refund)', copies: 1 }
    ],
    where_to_go: 'Health Insurer Client Desk / Support Email',
    notes: 'Halts premium billing. You may be eligible for a pro-rata refund of any remaining prepaid coverage premium.',
    is_active: true
  },
  {
    slug: 'vehicle-insurance-transfer',
    name: 'Vehicle Insurance Name Transfer',
    category: 'insurance',
    priority_week: 6,
    depends_on: ['register-death-cert'],
    conditions: { requires: ['has_vehicle'] },
    documents: [
      { name: 'Death Certificate', copies: 1 },
      { name: 'Succession certificate or Legal Heir cert copy', copies: 1 },
      { name: 'Transferred Vehicle Registration Certificate (RC)', copies: 1 },
      { name: 'Original motor insurance policy bond', copies: 1 }
    ],
    where_to_go: 'Motor Insurer office',
    notes: 'Must be coordinated alongside the RTO Registration transfer of the vehicle.',
    is_active: true
  },

  // STATE PROPERTY RECORDS (Gap 1)
  {
    slug: 'property-mutation-maharashtra',
    name: 'Property Mutation — 7/12 Update (Maharashtra)',
    category: 'property',
    priority_week: 8,
    depends_on: ['register-death-cert'],
    conditions: { requires: ['has_property'] },
    documents: [
      { name: 'Death Certificate of property owner', copies: 2 },
      { name: 'Original 7/12 extract (in deceased name)', copies: 1 },
      { name: 'Legal Heir Certificate / Will copy', copies: 1 },
      { name: 'NOC from all legal family heirs (notarized)', copies: 1 },
      { name: 'Property Tax paid receipt (no remaining dues)', copies: 1 },
      { name: 'Aadhaar copy of all family heirs', copies: 1 }
    ],
    where_to_go: 'Talathi office (rural area) or City Survey office (urban Mumbai/Pune)',
    portal_url: 'https://bhulekh.mahabhumi.gov.in',
    notes: 'Submit Form 6 (Hakkachi Nokand / Mutation). Processing takes 30–45 days. Broker/agent fees are common but fully optional.',
    is_active: true
  },
  {
    slug: 'property-mutation-karnataka',
    name: 'e-Khata Name Transfer (Karnataka)',
    category: 'property',
    priority_week: 8,
    depends_on: ['register-death-cert'],
    conditions: { requires: ['has_property'] },
    documents: [
      { name: 'Death Certificate (high resolution digital scan)', copies: 1 },
      { name: 'Legal Heir Certificate (Tahsildar approved scan)', copies: 1 },
      { name: 'Current physical Khata extract', copies: 1 },
      { name: 'Property tax zero-dues receipt', copies: 1 },
      { name: 'Notarized family affidavit (digital scan)', copies: 1 },
      { name: 'Aadhaar of applicant heir', copies: 1 }
    ],
    where_to_go: 'Digital online portal only — BBMP e-Khata platform',
    portal_url: 'https://bbmp.gov.in/ekhata',
    notes: 'FULLY DIGITAL from 2024. Paper khatas are obsolete. Pay the 2% transfer fee online. Steps: (1) apply online and submit scans, (2) download digital e-Khata certificate upon approval. Takes 20–30 days.',
    is_active: true
  },
  {
    slug: 'property-mutation-delhi',
    name: 'Property Mutation — Tehsil Office (Delhi)',
    category: 'property',
    priority_week: 8,
    depends_on: ['register-death-cert'],
    conditions: { requires: ['has_property'] },
    documents: [
      { name: 'Death Certificate of register-owner', copies: 2 },
      { name: 'SDM-approved Legal Heir Certificate', copies: 1 },
      { name: 'Property Registration deeds / Sale deed', copies: 1 },
      { name: 'No-Objection affidavit signed by other heirs', copies: 1 },
      { name: 'Water & Property tax receipt clearances', copies: 1 },
      { name: 'Applicant PAN and Aadhaar copies', copies: 2 }
    ],
    where_to_go: 'Revenue Tehsildar (One of the 11 sub-divisions of Delhi)',
    portal_url: 'https://revenue.delhi.gov.in',
    notes: 'Delhi property mutation is primarily offline and slow. Expect 2–3 physical visits and local queues. Formally request changing names on revenue books.',
    is_active: true
  },
  {
    slug: 'property-mutation-tamilnadu',
    name: 'Patta Transfer / Name Change (Tamil Nadu)',
    category: 'property',
    priority_week: 8,
    depends_on: ['register-death-cert'],
    conditions: { requires: ['has_property'] },
    documents: [
      { name: 'Death Certificate', copies: 2 },
      { name: 'Varisu Certificate (Tamil Nadu Legal Heir Cert)', copies: 1 },
      { name: 'Original Patta / Chitta document book', copies: 1 },
      { name: 'Encumbrance Certificate (EC — from local Sub-Registrar)', copies: 1 },
      { name: 'NOC release deeds from other siblings/spouse', copies: 1 },
      { name: 'Aadhaar of claimant heir', copies: 1 }
    ],
    where_to_go: 'Local Taluk Office (Tahsildar desk)',
    portal_url: 'https://tnreginet.gov.in',
    notes: 'Tamil Nadu refers to mutation as "Patta Transfer." Varisu certificate is issued on e-Seva portal. Encumbrance certificate is mandatory to confirm clean land history.',
    is_active: true
  },
  {
    slug: 'property-mutation-up',
    name: 'Dakhil Kharij — Property Mutation (Uttar Pradesh)',
    category: 'property',
    priority_week: 6,
    depends_on: ['register-death-cert'],
    conditions: { requires: ['has_property'] },
    documents: [
      { name: 'Death Certificate', copies: 3 },
      { name: 'Uttradhikari Praman Patra (Legal Heir Cert replica)', copies: 1 },
      { name: 'Khatauni (UP land registry certificate sheet)', copies: 1 },
      { name: 'Affidavit written on ₹10 non-judicial stamp paper', copies: 1 },
      { name: 'Aadhaar card copies of all family heirs', copies: 2 }
    ],
    where_to_go: 'Local Lekhpal (village ledger accountant) → Tehsildar office offline',
    portal_url: 'https://upbhulekh.gov.in',
    notes: 'Called Dakhil Kharij. Uttar Pradesh processes are slow and require coordination with local Lekhpals. Apply by Week 6 (earlier than other states) to buffer for delays.',
    is_active: true
  },
  {
    slug: 'property-mutation-generic',
    name: 'Property Mutation Name Transfer (General)',
    category: 'property',
    priority_week: 8,
    depends_on: ['register-death-cert'],
    conditions: { requires: ['has_property'] },
    documents: [
      { name: 'Deceased Death Certificate copy', copies: 2 },
      { name: 'Legal Heir Certificate / Succession cert', copies: 1 },
      { name: 'Title/Sale deeds of the specified property', copies: 1 },
      { name: 'NOC and signed releases from legal heirs', copies: 1 },
      { name: 'Aadhaar and photo proofs of applicants', copies: 2 }
    ],
    where_to_go: 'Local Tehsil / Block / Revenue Registrar Office',
    notes: 'Varies by state. Go to the municipal corporation or revenue ward office linked with the property address.',
    is_active: true
  },
  {
    slug: 'khata-transfer',
    name: 'Khata Transfer (Karnataka Urban)',
    category: 'property',
    priority_week: 10,
    depends_on: ['property-mutation-karnataka'],
    conditions: { requires: ['has_property'] },
    documents: [
      { name: 'Death Certificate', copies: 1 },
      { name: 'Succession certificate or Will copies', copies: 1 },
      { name: 'e-Khata Approved certificate copy', copies: 1 }
    ],
    where_to_go: 'BBMP Divisional Office',
    portal_url: 'https://bbmp.gov.in',
    notes: 'Finalizes your ownership entry within Bangalore local ward books for municipal tax listings.',
    is_active: true
  },
  {
    slug: 'rental-income-transfer',
    name: 'Transfer Commercial/Rental Agreements',
    category: 'property',
    priority_week: 6,
    depends_on: ['register-death-cert'],
    conditions: { requires: ['has_rental_property'] },
    documents: [
      { name: 'Death Certificate', copies: 1 },
      { name: 'Existing rental/lease agreement', copies: 1 },
      { name: 'New drafted lease agreement', copies: 1 }
    ],
    where_to_go: 'Property location / registrar if registered lease',
    notes: 'Draft a fresh agreement with tenants. Ensures rent is legally directed to the heir/nominee bank account.',
    is_active: true
  },

  // UTILITIES
  {
    slug: 'cancel-electricity',
    name: 'Transfer/Cancel Electricity Account',
    category: 'utilities',
    priority_week: 3,
    depends_on: ['register-death-cert'],
    conditions: {},
    letter_template_key: 'utility-cancellation',
    documents: [
      { name: 'Death Certificate copy', copies: 1 },
      { name: 'Latest electricity bill copy', copies: 1 },
      { name: 'Applicant ID and Address proof (Aadhaar/PAN)', copies: 1 },
      { name: 'Legal Heir Cert (if transferring name)', copies: 1 }
    ],
    where_to_go: 'Local DISCOM Office (e.g. BESCOM, MSEDCL, TANGEDCO, BSES)',
    notes: 'Transfer name to surviving spouse/heir without service cutoff fees. Check bill to find your exactly applicable state DISCOM.',
    is_active: true
  },
  {
    slug: 'cancel-gas-connection',
    name: 'Transfer / Halt LPG Gas Connection',
    category: 'utilities',
    priority_week: 3,
    depends_on: ['register-death-cert'],
    conditions: {},
    letter_template_key: 'utility-cancellation',
    documents: [
      { name: 'Death Certificate', copies: 1 },
      { name: 'LPG allocation gas book/passbook', copies: 1 },
      { name: 'Applicant KYC paperwork', copies: 1 }
    ],
    where_to_go: 'HP / Indane / Bharat Gas distributor store',
    notes: 'Transfer connection to standard family member’s name. Ensures safety deposits are saved without suspension.',
    is_active: true
  },
  {
    slug: 'transfer-mobile-number',
    name: 'Transfer/Close Deceased Mobile SIM',
    category: 'utilities',
    priority_week: 2,
    depends_on: ['register-death-cert'],
    conditions: {},
    documents: [
      { name: 'Death Certificate copy', copies: 1 },
      { name: 'Original active mobile SIM card', copies: 1 },
      { name: 'Applicant KYC card (Aadhaar / Passport)', copies: 1 }
    ],
    where_to_go: 'Telecom brand store (Airtel, Jio, Vi, BSNL)',
    notes: 'Extremely high priority in Week 2. Deceased SIM card is linked to Aadhaar and banks, posing significant OTP theft or banking fraud risks.',
    is_active: true
  },
  {
    slug: 'cancel-internet',
    name: 'Cancel Broadband/Internet Line',
    category: 'utilities',
    priority_week: 3,
    depends_on: ['register-death-cert'],
    conditions: {},
    letter_template_key: 'utility-cancellation',
    documents: [
      { name: 'Death Certificate copy', copies: 1 },
      { name: 'Broadband account connection details', copies: 1 }
    ],
    where_to_go: 'ISP Customer Desk / Support email',
    notes: 'Halts monthly recurring bill cycles. Return any optical router/hardware to clear cash deposits.',
    is_active: true
  },

  // DIGITAL
  {
    slug: 'google-account-memorialization',
    name: 'Google Inactive Account Setup',
    category: 'digital',
    priority_week: 5,
    depends_on: ['register-death-cert'],
    conditions: {},
    documents: [
      { name: 'Death Certificate photo upload', copies: 1 },
      { name: 'Heir relationship validation proof', copies: 1 }
    ],
    where_to_go: 'Google Inactive Account portal (g.co/memorialized)',
    portal_url: 'https://g.co/memorialized',
    notes: 'Activates memorial status or requests clean removal of emails and files according to Google safety clauses.',
    is_active: true
  },
  {
    slug: 'close-social-media',
    name: 'Memorialize/Close Social Accounts',
    category: 'digital',
    priority_week: 5,
    depends_on: ['register-death-cert'],
    conditions: {},
    documents: [
      { name: 'Death Certificate digital print', copies: 1 }
    ],
    where_to_go: 'Support centers on Facebook, Instagram, LinkedIn, and X',
    notes: 'Submit requests to lock profiles or remove directories. Prevents profile cloning or unsolicited postings.',
    is_active: true
  },
  {
    slug: 'cancel-subscriptions',
    name: 'Terminate Digital Subscriptions',
    category: 'digital',
    priority_week: 3,
    depends_on: ['register-death-cert'],
    conditions: {},
    documents: [],
    notes: 'Check phone/emails for recurring bills: Amazon Prime, Netflix, Hotstar, Spotify, Swiggy One, etc. Terminate online through application portals.',
    is_active: true
  }
];

export const SEED_TEMPLATES: LetterTemplate[] = [
  {
    key: 'bank-notification',
    name: 'Bank Notification of Death / Nominee Claim',
    output_format: 'formal',
    system_prompt: `You are helping an Indian family complete administrative tasks after a death.
Write a formal letter that is:
- Compassionate in tone but strictly professional in format
- Correctly formatted as an Indian formal letter (date top right, "To, The Branch Manager" format, and Subject/Reference structure)
- Complete and ready to print — no placeholders or bracketed fields left blank. Fill in all information provided or leave clean fields if fully missing.
- Factually precise — include only what you are given, invent nothing
- Written in simple, clear English
Output ONLY the letter text. No preamble, no explanation, no markdown backticks or commentary. Just the formatted letter itself ready to print.`,
    user_prompt_template: `Write a formal letter to {{institution_name}} notifying them of the death of account holder {{deceased_name}}, who passed away on {{date_of_death}}.
State of residence of the deceased is {{state_of_residence}}.
The letter should:
1. Inform the bank of the death of {{deceased_name}}
2. Request a freeze on joint or individual auto-debits pending nominee claims
3. Ask for the formal checklist of papers/forms required for the nominee to claim the deposits
4. Be addressed to: The Branch Manager, {{institution_name}}.
The letter is written by the legal heir/nominee of the deceased. Present the printed layout cleanly.`
  },
  {
    key: 'lic-claim',
    name: 'LIC Policy Death Claim Intimation',
    output_format: 'formal',
    system_prompt: `You are helping an Indian family complete administrative tasks after a death.
Write a formal letter that is:
- Compassionate in tone but strictly professional in format
- Correctly formatted as an Indian formal letter (To, The Branch Manager, LIC of India)
- Complete and ready to print — no placeholders left blank.
- Written in simple, clear English
Output ONLY the letter text. No preamble, no explanation.`,
    user_prompt_template: `Write a formal letter to LIC of India to intimate the death of policyholder {{deceased_name}}, who passed away on {{date_of_death}}.
1. Formally notify them of the death.
2. Request claim initiation papers (Form 3707/3801) for the nominee.
3. Detail and list policy items clearly.
The claimant is writing as the designated nominee. Address to: Standard Servicing LIC Branch Manager, LIC of India.`
  },
  {
    key: 'epf-withdrawal',
    name: 'EPF Composite Death Claim Request',
    output_format: 'application',
    system_prompt: `You are helping an Indian family complete administrative tasks after a death.
Write a formal cover letter for an EPF offline claim. Output ONLY the letter text, formatted professionally (To, The Regional Provident Fund Commissioner). No explanation, no intro text.`,
    user_prompt_template: `Write a formal cover letter to the Regional Provident Fund Commissioner (EPFO) regarding the death of subscriber {{deceased_name}} on {{date_of_death}}.
1. Intimate the death of UAN holder {{deceased_name}} (who worked at {{employer_name}}).
2. Request formal fast processing of the composite offline Death Claim kit (Form 20, 10D, and 5IF) signed by the employer.
3. State that the family needs the PF lumpsum, EDLI insurance, and family monthly pensions processed quickly.
4. Keep the text exceptionally structured and professional.`
  },
  {
    key: 'employer-notification',
    name: 'Employer Notification & Gratuity Claim',
    output_format: 'formal',
    system_prompt: `You are helping an Indian family notify the deceased person's employer.
Write a formal letter that is compassionate and direct. Output ONLY the letter text. No explanation.`,
    user_prompt_template: `Write a formal letter to the Human Resources / Officer in Charge at {{employer_name}} notifying them of the death of employee {{deceased_name}} on {{date_of_death}}.
1. Inform them of the death.
2. Request settlement of unpaid salaries, calculation of Gratuity benefits (Form K), group life insurance claims, and PF routing forms.
3. Offer nominee bank account details and death certificates for payroll closing.`
  },
  {
    key: 'utility-cancellation',
    name: 'Utility Cancellation / Transfer Request',
    output_format: 'formal',
    system_prompt: `You are helping an Indian family close or transfer a utility account.
Write a polite, formal letter. Output ONLY the letter text.`,
    user_prompt_template: `Write a formal letter to {{institution_name}} requesting cancellation or name-transfer of the utility service belonging to {{deceased_name}}, who passed away on {{date_of_death}}.
1. Reference the account/meter number clearly.
2. State the death as the reason.
3. Request adjustment of security deposits or closure of the contract.
Keep layout tidy.`
  },
  {
    key: 'aadhaar-deactivation',
    name: 'UIDAI Deactivation Request',
    output_format: 'formal',
    system_prompt: `You are helping an Indian family deactivate the Aadhaar card of a deceased person.
Write a formal letter to UIDAI. Output ONLY the letter text.`,
    user_prompt_template: `Write a formal notification to UIDAI regarding the deactivation / registration of death of Aadhaar holder {{deceased_name}}, who passed away on {{date_of_death}}.
1. State the deceased's details and Aadhaar number.
2. Enclose the death registration certificate details.
3. Pledge that this is to prevent fraud and identity misuse.`
  }
];
