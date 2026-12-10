import { getDatabase } from './db';
import type { CreateFamilyMemberInput, FamilyMember } from './types';
function makeId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : 'member-' + Date.now() + '-' + Math.random().toString(36).slice(2);
}
export async function listFamilyMembers(includeArchived = false): Promise<FamilyMember[]> {
  const db = await getDatabase();
  const sql = includeArchived ? 'SELECT * FROM family_members ORDER BY display_name COLLATE NOCASE;' : 'SELECT * FROM family_members WHERE archived_at IS NULL ORDER BY display_name COLLATE NOCASE;';
  const result = await db.query<FamilyMember>(sql);
  return result.values ?? [];
}
export async function createFamilyMember(input: CreateFamilyMemberInput): Promise<FamilyMember> {
  const name = input.displayName.trim();
  if (!name) throw new Error('A family member name is required.');
  const db = await getDatabase(); const id = makeId(); const now = new Date().toISOString();
  await db.run('INSERT INTO family_members(id,display_name,date_of_birth,relationship,phone,emergency_contact_name,emergency_contact_phone,notes,is_active,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,1,?,?);',
    [id,name,input.dateOfBirth ?? null,input.relationship ?? null,input.phone ?? null,input.emergencyContactName ?? null,input.emergencyContactPhone ?? null,input.notes ?? null,now,now]);
  const result = await db.query<FamilyMember>('SELECT * FROM family_members WHERE id = ? LIMIT 1;', [id]);
  const member = result.values?.[0];
  if (!member) throw new Error('Saved family member could not be loaded.');
  return member;
}
export async function archiveFamilyMember(id: string): Promise<void> {
  const db = await getDatabase(); const now = new Date().toISOString();
  await db.run('UPDATE family_members SET is_active = 0, archived_at = ?, updated_at = ? WHERE id = ?;', [now,now,id]);
}
