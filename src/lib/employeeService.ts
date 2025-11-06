import { supabase } from '../lib/supabase'

export interface Employee {
  id?: string
  company_id: string
  employee_number: string
  full_name: string
  full_name_ar: string
  email?: string
  phone?: string
  position?: string
  position_ar?: string
  department?: string
  hire_date?: string
  basic_salary: number
  allowances: number
  deductions: number
  bank_account?: string
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface Payroll {
  id?: string
  company_id: string
  employee_id: string
  payroll_date: string
  period_start: string
  period_end: string
  basic_salary: number
  allowances: number
  overtime: number
  deductions: number
  taxes: number
  net_salary: number
  status: 'draft' | 'approved' | 'paid'
  notes?: string
  created_at?: string
  updated_at?: string
  employee?: Employee
}

export const employeeService = {
  async getAll(companyId: string): Promise<Employee[]> {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .eq('company_id', companyId)
      .order('employee_number', { ascending: true })

    if (error) throw error
    return data || []
  },

  async getById(id: string): Promise<Employee | null> {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  },

  async create(employee: Omit<Employee, 'id' | 'created_at' | 'updated_at'>): Promise<Employee> {
    const { data, error } = await supabase
      .from('employees')
      .insert([employee])
      .select()
      .single()

    if (error) throw error
    return data
  },

  async update(id: string, updates: Partial<Employee>): Promise<Employee> {
    const { data, error } = await supabase
      .from('employees')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('employees')
      .delete()
      .eq('id', id)

    if (error) throw error
  },

  async search(companyId: string, searchTerm: string): Promise<Employee[]> {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .eq('company_id', companyId)
      .or(`employee_number.ilike.%${searchTerm}%,full_name.ilike.%${searchTerm}%,full_name_ar.ilike.%${searchTerm}%`)

    if (error) throw error
    return data || []
  },

  async getActiveEmployees(companyId: string): Promise<Employee[]> {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .eq('company_id', companyId)
      .eq('is_active', true)

    if (error) throw error
    return data || []
  },
}

export const payrollService = {
  async getAll(companyId: string, filters?: { month?: string; status?: string }): Promise<Payroll[]> {
    let query = supabase
      .from('payroll')
      .select(`
        *,
        employee:employees(*)
      `)
      .eq('company_id', companyId)
      .order('payroll_date', { ascending: false })

    if (filters?.status) {
      query = query.eq('status', filters.status)
    }

    const { data, error } = await query

    if (error) throw error
    return data || []
  },

  async create(payroll: Omit<Payroll, 'id' | 'created_at' | 'updated_at'>): Promise<Payroll> {
    const { data, error } = await supabase
      .from('payroll')
      .insert([payroll])
      .select()
      .single()

    if (error) throw error
    return data
  },

  async approve(id: string): Promise<Payroll> {
    const { data, error } = await supabase
      .from('payroll')
      .update({ status: 'approved' })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async markAsPaid(id: string): Promise<Payroll> {
    const { data, error } = await supabase
      .from('payroll')
      .update({ status: 'paid' })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },
}
