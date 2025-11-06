import { supabase } from '../lib/supabase'

export interface JournalEntry {
  id?: string
  company_id: string
  entry_number: string
  entry_date: string
  description?: string
  description_ar?: string
  reference_number?: string
  total_debit: number
  total_credit: number
  status: 'draft' | 'approved' | 'posted'
  created_by: string
  approved_by?: string
  approved_at?: string
  created_at?: string
  updated_at?: string
  lines?: JournalEntryLine[]
}

export interface JournalEntryLine {
  id?: string
  journal_entry_id: string
  account_id: string
  debit: number
  credit: number
  description?: string
  created_at?: string
  account?: {
    account_code: string
    account_name_ar: string
  }
}

export const journalService = {
  async getAll(companyId: string, filters?: { status?: string; startDate?: string; endDate?: string }): Promise<JournalEntry[]> {
    let query = supabase
      .from('journal_entries')
      .select('*')
      .eq('company_id', companyId)
      .order('entry_date', { ascending: false })

    if (filters?.status) {
      query = query.eq('status', filters.status)
    }
    if (filters?.startDate) {
      query = query.gte('entry_date', filters.startDate)
    }
    if (filters?.endDate) {
      query = query.lte('entry_date', filters.endDate)
    }

    const { data, error } = await query

    if (error) throw error
    return data || []
  },

  async getById(id: string): Promise<JournalEntry | null> {
    const { data, error } = await supabase
      .from('journal_entries')
      .select(`
        *,
        lines:journal_entry_lines(
          *,
          account:accounts(account_code, account_name_ar)
        )
      `)
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  },

  async create(entry: Omit<JournalEntry, 'id' | 'created_at' | 'updated_at'>, lines: Omit<JournalEntryLine, 'id' | 'journal_entry_id' | 'created_at'>[]): Promise<JournalEntry> {
    // إنشاء القيد الرئيسي
    const { data: entryData, error: entryError } = await supabase
      .from('journal_entries')
      .insert([entry])
      .select()
      .single()

    if (entryError) throw entryError

    // إنشاء السطور
    const linesWithEntryId = lines.map(line => ({
      ...line,
      journal_entry_id: entryData.id
    }))

    const { error: linesError } = await supabase
      .from('journal_entry_lines')
      .insert(linesWithEntryId)

    if (linesError) throw linesError

    return entryData
  },

  async update(id: string, updates: Partial<JournalEntry>): Promise<JournalEntry> {
    const { data, error } = await supabase
      .from('journal_entries')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    // حذف السطور أولاً
    const { error: linesError } = await supabase
      .from('journal_entry_lines')
      .delete()
      .eq('journal_entry_id', id)

    if (linesError) throw linesError

    // حذف القيد الرئيسي
    const { error } = await supabase
      .from('journal_entries')
      .delete()
      .eq('id', id)

    if (error) throw error
  },

  async approve(id: string, userId: string): Promise<JournalEntry> {
    const { data, error } = await supabase
      .from('journal_entries')
      .update({
        status: 'approved',
        approved_by: userId,
        approved_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async post(id: string): Promise<JournalEntry> {
    const { data, error } = await supabase
      .from('journal_entries')
      .update({ status: 'posted' })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },
}
