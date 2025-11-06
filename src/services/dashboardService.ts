import { supabase } from '../lib/supabase'
import { DashboardStats } from '../types/database'

export const dashboardService = {
  async getDashboardStats(companyId: string): Promise<DashboardStats> {
    // Get revenue accounts total
    const { data: revenueAccounts } = await supabase
      .from('accounts')
      .select('balance')
      .eq('company_id', companyId)
      .eq('account_type', 'revenue')
    
    const totalRevenue = revenueAccounts?.reduce((sum, acc) => sum + acc.balance, 0) || 0

    // Get expense accounts total
    const { data: expenseAccounts } = await supabase
      .from('accounts')
      .select('balance')
      .eq('company_id', companyId)
      .eq('account_type', 'expense')
    
    const totalExpenses = expenseAccounts?.reduce((sum, acc) => sum + acc.balance, 0) || 0

    // Get cash accounts
    const { data: cashAccounts } = await supabase
      .from('accounts')
      .select('balance')
      .eq('company_id', companyId)
      .eq('account_type', 'asset')
      .ilike('account_name_ar', '%نقد%')
    
    const cashBalance = cashAccounts?.reduce((sum, acc) => sum + acc.balance, 0) || 0

    // Get accounts receivable
    const { data: receivableAccounts } = await supabase
      .from('accounts')
      .select('balance')
      .eq('company_id', companyId)
      .ilike('account_name_ar', '%عملاء%')
    
    const accountsReceivable = receivableAccounts?.reduce((sum, acc) => sum + acc.balance, 0) || 0

    // Get accounts payable
    const { data: payableAccounts } = await supabase
      .from('accounts')
      .select('balance')
      .eq('company_id', companyId)
      .ilike('account_name_ar', '%موردين%')
    
    const accountsPayable = Math.abs(payableAccounts?.reduce((sum, acc) => sum + acc.balance, 0) || 0)

    // Get inventory value
    const { data: products } = await supabase
      .from('products')
      .select('current_stock, purchase_price')
      .eq('company_id', companyId)
    
    const inventoryValue = products?.reduce((sum, p) => sum + (p.current_stock * p.purchase_price), 0) || 0

    // Get employee count
    const { count: employeeCount } = await supabase
      .from('employees')
      .select('*', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('is_active', true)

    return {
      totalRevenue,
      totalExpenses,
      netProfit: totalRevenue - totalExpenses,
      cashBalance,
      accountsReceivable,
      accountsPayable,
      inventoryValue,
      employeeCount: employeeCount || 0
    }
  }
}
