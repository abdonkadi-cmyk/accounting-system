import { supabase } from '../lib/supabase'

export interface Invoice {
  id?: string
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
  created_at?: string
  updated_at?: string
  items?: InvoiceItem[]
}

export interface InvoiceItem {
  id?: string
  invoice_id: string
  product_id?: string
  product_name: string
  quantity: number
  unit_price: number
  tax_rate: number
  discount_rate: number
  line_total: number
  created_at?: string
}

export const invoiceService = {
  async getAll(companyId: string, filters?: { type?: string; status?: string }): Promise<Invoice[]> {
    let query = supabase
      .from('invoices')
      .select('*')
      .eq('company_id', companyId)
      .order('invoice_date', { ascending: false })

    if (filters?.type) {
      query = query.eq('invoice_type', filters.type)
    }
    if (filters?.status) {
      query = query.eq('status', filters.status)
    }

    const { data, error } = await query

    if (error) throw error
    return data || []
  },

  async getById(id: string): Promise<Invoice | null> {
    const { data, error } = await supabase
      .from('invoices')
      .select(`
        *,
        items:invoice_items(*)
      `)
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  },

  async create(invoice: Omit<Invoice, 'id' | 'created_at' | 'updated_at'>, items: Omit<InvoiceItem, 'id' | 'invoice_id' | 'created_at'>[]): Promise<Invoice> {
    const { data: invoiceData, error: invoiceError } = await supabase
      .from('invoices')
      .insert([invoice])
      .select()
      .single()

    if (invoiceError) throw invoiceError

    const itemsWithInvoiceId = items.map(item => ({
      ...item,
      invoice_id: invoiceData.id
    }))

    const { error: itemsError } = await supabase
      .from('invoice_items')
      .insert(itemsWithInvoiceId)

    if (itemsError) throw itemsError

    return invoiceData
  },

  async update(id: string, updates: Partial<Invoice>): Promise<Invoice> {
    const { data, error } = await supabase
      .from('invoices')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error: itemsError } = await supabase
      .from('invoice_items')
      .delete()
      .eq('invoice_id', id)

    if (itemsError) throw itemsError

    const { error } = await supabase
      .from('invoices')
      .delete()
      .eq('id', id)

    if (error) throw error
  },

  async updatePayment(id: string, amount: number): Promise<Invoice> {
    const { data: invoice } = await supabase
      .from('invoices')
      .select('paid_amount, total_amount')
      .eq('id', id)
      .single()

    if (!invoice) throw new Error('Invoice not found')

    const newPaidAmount = invoice.paid_amount + amount
    const newStatus = newPaidAmount >= invoice.total_amount ? 'paid' : 'issued'

    const { data, error } = await supabase
      .from('invoices')
      .update({ 
        paid_amount: newPaidAmount,
        status: newStatus
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },
}
