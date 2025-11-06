// Database Types
export interface Profile {
  id: string
  user_id: string
  full_name: string
  email: string
  role: 'admin' | 'accountant' | 'user'
  company_id?: string
  phone?: string
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface Company {
  id: string
  name: string
  name_ar: string
  tax_number?: string
  registration_number?: string
  address?: string
  address_ar?: string
  phone?: string
  email?: string
  logo_url?: string
  currency: string
  fiscal_year_start?: string
  created_by: string
  created_at: string
  updated_at: string
}

export interface Account {
  id: string
  company_id: string
  account_code: string
  account_name: string
  account_name_ar: string
  account_type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense'
  parent_account_id?: string
  balance: number
  is_active: boolean
  description?: string
  created_at: string
  updated_at: string
}

export interface JournalEntry {
  id: string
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
  created_at: string
  updated_at: string
}

export interface JournalEntryLine {
  id: string
  journal_entry_id: string
  account_id: string
  debit: number
  credit: number
  description?: string
  created_at: string
}

export interface Product {
  id: string
  company_id: string
  product_code: string
  product_name: string
  product_name_ar: string
  category?: string
  unit?: string
  purchase_price?: number
  selling_price?: number
  current_stock: number
  min_stock: number
  description?: string
  image_url?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CustomerSupplier {
  id: string
  company_id: string
  type: 'customer' | 'supplier' | 'both'
  name: string
  name_ar: string
  tax_number?: string
  email?: string
  phone?: string
  address?: string
  credit_limit: number
  current_balance: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Invoice {
  id: string
  company_id: string
  invoice_number: string
  invoice_type: 'sale' | 'purchase'
  invoice_date: string
  due_date?: string
  customer_supplier_id: string
  customer_supplier_name: string
  subtotal: number
  tax_amount: number
  discount_amount: number
  total_amount: number
  paid_amount: number
  status: 'draft' | 'issued' | 'paid' | 'overdue' | 'cancelled'
  notes?: string
  created_by: string
  created_at: string
  updated_at: string
}

export interface InvoiceItem {
  id: string
  invoice_id: string
  product_id?: string
  product_name: string
  quantity: number
  unit_price: number
  tax_rate: number
  discount_rate: number
  line_total: number
  created_at: string
}

export interface Employee {
  id: string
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
  created_at: string
  updated_at: string
}

export interface Payroll {
  id: string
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
  created_at: string
  updated_at: string
}

export interface Attendance {
  id: string
  company_id: string
  employee_id: string
  attendance_date: string
  check_in?: string
  check_out?: string
  hours_worked: number
  status: 'present' | 'absent' | 'late' | 'leave'
  notes?: string
  created_at: string
}

// Dashboard Stats
export interface DashboardStats {
  totalRevenue: number
  totalExpenses: number
  netProfit: number
  cashBalance: number
  accountsReceivable: number
  accountsPayable: number
  inventoryValue: number
  employeeCount: number
}
