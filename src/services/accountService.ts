import { supabase } from '../lib/supabase'
import { Account } from '../types/database'

export const accountService = {
  // Get all accounts for a company
  async getAccounts(companyId: string): Promise<Account[]> {
    const { data, error } = await supabase
      .from('accounts')
      .select('*')
      .eq('company_id', companyId)
      .eq('is_active', true)
      .order('account_code')

    if (error) throw error
    return data || []
  },

  // Get a single account
  async getAccount(id: string): Promise<Account | null> {
    const { data, error } = await supabase
      .from('accounts')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error) throw error
    return data
  },

  // Create new account
  async createAccount(account: Omit<Account, 'id' | 'created_at' | 'updated_at'>): Promise<Account> {
    const { data, error } = await supabase
      .from('accounts')
      .insert(account)
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Update account
  async updateAccount(id: string, updates: Partial<Account>): Promise<Account> {
    const { data, error } = await supabase
      .from('accounts')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Delete account (soft delete)
  async deleteAccount(id: string): Promise<void> {
    const { error} = await supabase
      .from('accounts')
      .update({ is_active: false })
      .eq('id', id)

    if (error) throw error
  },

  // Get account balance
  async getAccountBalance(accountId: string): Promise<number> {
    const { data, error } = await supabase
      .from('accounts')
      .select('balance')
      .eq('id', accountId)
      .single()

    if (error) throw error
    return data?.balance || 0
  }
}
