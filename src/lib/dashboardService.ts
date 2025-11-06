import { supabase } from '../lib/supabase'

export interface DashboardStats {
  totalRevenue: number
  totalExpenses: number
  netProfit: number
  totalInvoices: number
  paidInvoices: number
  pendingInvoices: number
  overdueInvoices: number
  totalProducts: number
  lowStockProducts: number
  totalEmployees: number
  activeEmployees: number
  totalAccounts: number
  recentJournalEntries: number
}

export interface RevenueExpenseTrend {
  month: string
  revenue: number
  expenses: number
}

export interface AccountTypeSummary {
  type: string
  count: number
  totalBalance: number
}

export const dashboardService = {
  async getStats(companyId: string): Promise<DashboardStats> {
    // الإيرادات والمصروفات
    const { data: accounts } = await supabase
      .from('accounts')
      .select('account_type, balance')
      .eq('company_id', companyId)

    const totalRevenue = accounts?.filter(a => a.account_type === 'revenue').reduce((sum, a) => sum + a.balance, 0) || 0
    const totalExpenses = accounts?.filter(a => a.account_type === 'expense').reduce((sum, a) => sum + a.balance, 0) || 0
    const netProfit = totalRevenue - totalExpenses

    // الفواتير
    const { data: invoices } = await supabase
      .from('invoices')
      .select('status')
      .eq('company_id', companyId)

    const totalInvoices = invoices?.length || 0
    const paidInvoices = invoices?.filter(i => i.status === 'paid').length || 0
    const pendingInvoices = invoices?.filter(i => i.status === 'issued').length || 0
    const overdueInvoices = invoices?.filter(i => i.status === 'overdue').length || 0

    // المنتجات
    const { data: products } = await supabase
      .from('products')
      .select('current_stock, min_stock')
      .eq('company_id', companyId)

    const totalProducts = products?.length || 0
    const lowStockProducts = products?.filter(p => p.current_stock <= p.min_stock).length || 0

    // الموظفين
    const { data: employees } = await supabase
      .from('employees')
      .select('is_active')
      .eq('company_id', companyId)

    const totalEmployees = employees?.length || 0
    const activeEmployees = employees?.filter(e => e.is_active).length || 0

    // الحسابات
    const totalAccounts = accounts?.length || 0

    // قيود اليومية الأخيرة (آخر 30 يوم)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const { data: recentEntries } = await supabase
      .from('journal_entries')
      .select('id')
      .eq('company_id', companyId)
      .gte('entry_date', thirtyDaysAgo.toISOString().split('T')[0])

    const recentJournalEntries = recentEntries?.length || 0

    return {
      totalRevenue,
      totalExpenses,
      netProfit,
      totalInvoices,
      paidInvoices,
      pendingInvoices,
      overdueInvoices,
      totalProducts,
      lowStockProducts,
      totalEmployees,
      activeEmployees,
      totalAccounts,
      recentJournalEntries,
    }
  },

  async getRevenueExpenseTrend(companyId: string, months: number = 6): Promise<RevenueExpenseTrend[]> {
    // هذه دالة مبسطة - في التطبيق الحقيقي، ستحسب من قيود اليومية
    const { data: accounts } = await supabase
      .from('accounts')
      .select('account_type, balance')
      .eq('company_id', companyId)
      .in('account_type', ['revenue', 'expense'])

    const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
    const currentMonth = new Date().getMonth()
    
    const trend: RevenueExpenseTrend[] = []
    for (let i = months - 1; i >= 0; i--) {
      const monthIndex = (currentMonth - i + 12) % 12
      trend.push({
        month: monthNames[monthIndex],
        revenue: Math.random() * 100000 + 50000, // مؤقت - يجب حسابه من البيانات الفعلية
        expenses: Math.random() * 80000 + 40000, // مؤقت
      })
    }

    return trend
  },

  async getAccountTypeSummary(companyId: string): Promise<AccountTypeSummary[]> {
    const { data: accounts } = await supabase
      .from('accounts')
      .select('account_type, balance')
      .eq('company_id', companyId)

    const summary = new Map<string, { count: number; totalBalance: number }>()

    accounts?.forEach(account => {
      const existing = summary.get(account.account_type) || { count: 0, totalBalance: 0 }
      summary.set(account.account_type, {
        count: existing.count + 1,
        totalBalance: existing.totalBalance + account.balance,
      })
    })

    return Array.from(summary.entries()).map(([type, data]) => ({
      type,
      ...data,
    }))
  },

  async getRecentActivities(companyId: string, limit: number = 10) {
    const { data: journalEntries } = await supabase
      .from('journal_entries')
      .select('id, entry_number, entry_date, description_ar, total_debit, status')
      .eq('company_id', companyId)
      .order('entry_date', { ascending: false })
      .limit(limit)

    return journalEntries || []
  },
}
