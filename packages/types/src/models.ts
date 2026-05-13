export type DegreeType = 'MSc' | 'MBA' | 'JD' | 'MD'
export type EducationLevel = 'high_school' | 'bachelors' | 'masters'
export type RequirementType = 'document' | 'test' | 'essay' | 'letter' | 'interview'
export type EvidenceType = 'upload' | 'score' | 'text' | 'confirmation'
export type ChecklistStatus = 'pending' | 'in_progress' | 'complete'
export type TimelineStatus = 'upcoming' | 'due_soon' | 'overdue' | 'done'

export interface Requirement {
  id: string
  type: RequirementType
  title: string
  description: string
  dueOffsetDays: number
  required: boolean
  evidenceType: EvidenceType
}

export interface Program {
  id: string
  name: string
  university: string
  degreeType: DegreeType
  applicationDeadline: string
  requirements: Requirement[]
}

export interface TestScores {
  sat?: number
  gre?: number
  gmat?: number
  toefl?: number
}

export interface StudentProfile {
  id: string
  name: string
  email: string
  educationLevel: EducationLevel
  gpa: number
  testScores: TestScores
  targetTerm: string
  createdAt: string
}

export interface ChecklistItem {
  id: string
  profileId: string
  programId: string
  requirementId: string
  status: ChecklistStatus
  dueDate: string
  notes: string | null
  updatedAt: string
}

export interface TimelineEvent {
  id: string
  title: string
  date: string
  status: TimelineStatus
  relatedRequirementId: string
}

export interface ReadinessResult {
  readinessScore: number
  completedCount: number
  totalRequired: number
  missingRequirements: Requirement[]
  nextMilestones: TimelineEvent[]
}
