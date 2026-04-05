import { supabase } from '../lib/supabase';
import { Database } from '../lib/database.types';
import { toSupabaseTimestamp } from '../lib/dateUtils';

type Admission = Database['public']['Tables']['admissions']['Row'];
type AdmissionInsert = Database['public']['Tables']['admissions']['Insert'];
type AdmissionUpdate = Database['public']['Tables']['admissions']['Update'];

export class AdmissionService {

  async getAll() {
    const { data, error } = await supabase
      .from('admissions')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async getById(id: string) {
    const { data, error } = await supabase
      .from('admissions')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  async getByStatus(status: 'pending' | 'approved' | 'rejected') {
    const { data, error } = await supabase
      .from('admissions')
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async getPending() {
    return this.getByStatus('pending');
  }

  // ✅ FIXED CREATE (IMPORTANT)
  async create(admission: any) {
    const { data, error } = await supabase
      .from('admissions')
      .insert([{
        student_name: admission.student_name || admission.name || 'No Name', // 🔥 FIX
        email: admission.email,
        phone: admission.phone,
        course: admission.course,
        status: 'pending',
        applied_date: new Date().toISOString(),
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async update(id: string, updates: AdmissionUpdate) {
    const { data, error } = await supabase
      .from('admissions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // ✅ FIXED APPROVE
  async approve(id: string, approvedBy: string) {

    const { data: admission, error: fetchError } = await supabase
      .from('admissions')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError) throw fetchError;

    const { error: updateError } = await supabase
      .from('admissions')
      .update({
        status: 'approved',
        approved_by: approvedBy,
        approved_at: toSupabaseTimestamp(new Date()),
      })
      .eq('id', id);

    if (updateError) throw updateError;

    const { count } = await supabase
      .from('students')
      .select('*', { count: 'exact', head: true });

    const studentId = `COL2025-${String((count || 0) + 1).padStart(4, '0')}`;

    // 🔥 HANDLE NAME SPLIT
    const fullName = admission.student_name || 'No Name';
    const firstName = fullName.split(' ')[0] || '';
    const lastName = fullName.split(' ').slice(1).join(' ') || '';

    const { data: student, error: studentError } = await supabase
      .from('students')
      .insert([{
        student_id: studentId,
        first_name: firstName,
        last_name: lastName,
        name: fullName,
        email: admission.email,
        phone: admission.phone,
        course: admission.course,
        status: 'Active',
        fee_balance: 0,
      }])
      .select()
      .single();

    if (studentError) throw studentError;

    return { admission, student };
  }

  async reject(id: string, rejectedBy: string, reason?: string) {
    const { data, error } = await supabase
      .from('admissions')
      .update({
        status: 'rejected',
        approved_by: rejectedBy,
        approved_at: toSupabaseTimestamp(new Date()),
        rejection_reason: reason,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async delete(id: string) {
    const { error } = await supabase
      .from('admissions')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // ✅ FIXED SEARCH
  async search(query: string) {
    const { data, error } = await supabase
      .from('admissions')
      .select('*')
      .or(`student_name.ilike.%${query}%,email.ilike.%${query}%`) // 🔥 FIX

      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async getCountByStatus() {
    const { data, error } = await supabase
      .from('admissions')
      .select('status');

    if (error) throw error;

    const counts = {
      pending: 0,
      approved: 0,
      rejected: 0,
      total: data.length,
    };

    data.forEach(admission => {
      if (admission.status === 'pending') counts.pending++;
      else if (admission.status === 'approved') counts.approved++;
      else if (admission.status === 'rejected') counts.rejected++;
    });

    return counts;
  }

  async getByDateRange(startDate: string, endDate: string) {
    const { data, error } = await supabase
      .from('admissions')
      .select('*')
      .gte('created_at', startDate)
      .lte('created_at', endDate)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }
}

export const admissionService = new AdmissionService();