import { supabase } from '../lib/supabase'
import { JournalEntry, JournalEntryLine } from '../types/database'

export const journalService = {
  // Get all journal entries
  async getJournalEntries(companyId: string): Promise<JournalEntry[]> {
    const { data, error } = await supabase
      .from('journal_entries')
      .select('*')
      .eq('company_id', companyId)
      .order('entry_date', { ascending: false })

    if (error) throw error
    return data || []
  },

  // Get single journal entry with lines
  async getJournalEntry(id: string): Promise<{ entry: JournalEntry; lines: JournalEntryLine[] } | null> {
    const { data: entry, error: entryError } = await supabase
      .from('journal_entries')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (entryError) throw entryError
    if (!entry) return null

    const { data: lines, error: linesError } = await supabase
      .from('journal_entry_lines')
      .select('*, accounts(*)')
      .eq('journal_entry_id', id)

    if (linesError) throw linesError

    return { entry, lines: lines || [] }
  },

  // Create journal entry with lines
  async createJournalEntry(
    entry: Omit<JournalEntry, 'id' | 'created_at' | 'updated_at'>,
    lines: Omit<JournalEntryLine, 'id' | 'journal_entry_id' | 'created_at'>[]
  ): Promise<JournalEntry> {
    // Calculate totals
    const totalDebit = lines.reduce((sum, line) => sum + line.debit, 0)
    const totalCredit = lines.reduce((sum, line) => sum + line.credit, 0)

    // Validate balanced entry
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      throw new Error('القيد غير متوازن: مجموع المدين يجب أن يساوي مجموع الدائن')
    }

    // Insert entry
    const { data: newEntry, error: entryError } = await supabase
      .from('journal_entries')
      .insert({
        ...entry,
        total_debit: totalDebit,
        total_credit: totalCredit
      })
      .select()
      .single()

    if (entryError) throw entryError

    // Insert lines
    const linesWithEntryId = lines.map(line => ({
      ...line,
      journal_entry_id: newEntry.id
    }))

    const { error: linesError } = await supabase
      .from('journal_entry_lines')
      .insert(linesWithEntryId)

    if (linesError) throw linesError

    // Update account balances
    for (const line of lines) {
      const { data: account } = await supabase
        .from('accounts')
        .select('balance, account_type')
        .eq('id', line.account_id)
        .single()

      if (account) {
        let newBalance = account.balance
        
        // Debit increases: assets, expenses
        // Credit increases: liabilities, equity, revenue
        if (['asset', 'expense'].includes(account.account_type)) {
          newBalance += line.debit - line.credit
        } else {
          newBalance += line.credit - line.debit
        }

        await supabase
          .from('accounts')
          .update({ balance: newBalance })
          .eq('id', line.account_id)
      }
    }

    return newEntry
  },

  // Update journal entry status
  async updateJournalEntryStatus(id: string, status: string): Promise<void> {
    const { error } = await supabase
      .from('journal_entries')
      .update({ status })
      .eq('id', id)

    if (error) throw error
  },

  // Delete journal entry
  async deleteJournalEntry(id: string): Promise<void> {
    // Delete lines first
    const { error: linesError } = await supabase
      .from('journal_entry_lines')
      .delete()
      .eq('journal_entry_id', id)

    if (linesError) throw linesError

    // Delete entry
    const { error } = await supabase
      .from('journal_entries')
      .delete()
      .eq('id', id)

    if (error) throw error
  }
}
