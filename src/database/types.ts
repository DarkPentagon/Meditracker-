export type DoseOutcome = 'taken' | 'skipped' | 'missed';
export type DoseStatus = 'pending' | DoseOutcome;
export type RecurrenceType = 'daily' | 'weekly' | 'custom' | 'once';
export interface FamilyMember {
  id: string; display_name: string; date_of_birth: string | null; relationship: string | null;
  phone: string | null; emergency_contact_name: string | null; emergency_contact_phone: string | null;
  notes: string | null; is_active: 0 | 1; created_at: string; updated_at: string; archived_at: string | null;
}
export interface CreateFamilyMemberInput {
  displayName: string; dateOfBirth?: string; relationship?: string; phone?: string;
  emergencyContactName?: string; emergencyContactPhone?: string; notes?: string;
}
