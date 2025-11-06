import { supabase } from '../lib/supabase'

export interface Account {
  id?: string
  company_id: string
  account_code: string
  account_name: string
  account_name_ar: string
  account_type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense'
  parent_account_id?: string
  balance: number
  is_active: boolean
  description?: string
  created_at?: string
  updated_at?: string
}

export const accountService = {
  async getAll(companyId: string): Promise<Account[]> {
    const { data, error } = await supabase
      .from('accounts')
      .select('*')
      .eq('company_id', companyId)
      .order('account_code', { ascending: true })

    if (error) throw error
    return data || []
  },

  async getById(id: string): Promise<Account | null> {
    const { data, error } = await supabase
      .from('accounts')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  },

  async create(account: Omit<Account, 'id' | 'created_at' | 'updated_at'>): Promise<Account> {
    const { data, error } = await supabase
      .from('accounts')
      .insert([account])
      .select()
      .single()

    if (error) throw error
    return data
  },

  async update(id: string, updates: Partial<Account>): Promise<Account> {
    const { data, error} = await supabase
      .from('accounts')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('accounts')
      .delete()
      .eq('id', id)

    if (error) throw error
  },

  async getByType(companyId: string, accountType: string): Promise<Account[]> {
    const { data, error } = await supabase
      .from('accounts')
      .select('*')
      .eq('company_id', companyId)
      .eq('account_type', accountType)
      .order('account_code', { ascending: true })

    if (error) throw error
    return data || []
  },

  async search(companyId: string, searchTerm: string): Promise<Account[]> {
    const { data, error } = await supabase
      .from('accounts')
      .select('*')
      .eq('company_id', companyId)
      .or(`account_code.ilike.%${searchTerm}%,account_name.ilike.%${searchTerm}%,account_name_ar.ilike.%${searchTerm}%`)
      .order('account_code', { ascending: true})

    if (error) throw error
    return data || []
  },
}
