import React, { useEffect, useState } from 'react'
import { TrendingUp, TrendingDown, DollarSign, Users, Package, FileText, AlertCircle } from 'lucide-react'
import { dashboardService, DashboardStats } from '../lib/dashboardService'
import { useAuth } from '../contexts/AuthContext'

const DashboardPage: React.FC = () => {
  const { profile } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadDashboard = async () => {
      if (!profile?.company_id) {
        setError('لم يتم العثور على معلومات الشركة')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const data = await dashboardService.getStats(profile.company_id)
        setStats(data)
        setError(null)
      } catch (err) {
        console.error('خطأ في تحميل البيانات:', err)
        setError('حدث خطأ في تحميل البيانات. يرجى التأكد من إعداد قاعدة البيانات.')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [profile?.company_id])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('ar-YE', { maximumFractionDigits: 0 }).format(value)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-neutral-600">جاري تحميل البيانات...</p>
        </div>
      </div>
    )
  }

  if (error || !stats) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-error-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-neutral-900 mb-2">تنبيه</h2>
          <p className="text-neutral-600 mb-4">{error || 'لم يتم العثور على البيانات'}</p>
          <p className="text-sm text-neutral-500">يرجى اتباع دليل الإعداد في <code className="bg-neutral-100 px-2 py-1 rounded">SETUP_DATABASE.md</code></p>
        </div>
      </div>
    )
  }

  const dashboardCards = [
    { title: 'صافي الربح', value: formatCurrency(stats.netProfit), unit: 'ريال', icon: TrendingUp, trend: stats.netProfit >= 0 ? 'up' : 'down' },
    { title: 'إجمالي المصروفات', value: formatCurrency(stats.totalExpenses), unit: 'ريال', icon: TrendingDown, trend: 'down' },
    { title: 'إجمالي الإيرادات', value: formatCurrency(stats.totalRevenue), unit: 'ريال', icon: DollarSign, trend: 'up' },
    { title: 'الفواتير المعلقة', value: stats.pendingInvoices.toString(), unit: 'فاتورة', icon: FileText, trend: 'neutral' },
    { title: 'المنتجات', value: stats.totalProducts.toString(), unit: `منتج (${stats.lowStockProducts} نفذ)`, icon: Package, trend: stats.lowStockProducts > 0 ? 'warning' : 'up' },
    { title: 'الموظفين النشطين', value: stats.activeEmployees.toString(), unit: `من ${stats.totalEmployees}`, icon: Users, trend: 'up' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-neutral-900">لوحة المعلومات</h1>
        <p className="text-neutral-600">آخر تحديث: {new Date().toLocaleDateString('ar-YE')}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {dashboardCards.map((card, index) => (
          <div key={index} className="bg-white rounded-xl shadow-md p-6 border border-neutral-200 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${
                card.trend === 'up' ? 'bg-success-100' : 
                card.trend === 'warning' ? 'bg-warning-100' : 
                'bg-primary-100'
              }`}>
                <card.icon className={`w-6 h-6 ${
                  card.trend === 'up' ? 'text-success-600' : 
                  card.trend === 'warning' ? 'text-warning-600' : 
                  'text-primary-600'
                }`} />
              </div>
            </div>
            <h3 className="text-neutral-600 text-sm mb-2">{card.title}</h3>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-neutral-900">{card.value}</span>
              <span className="text-neutral-500 text-sm">{card.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6 border border-neutral-200">
          <h3 className="text-lg font-bold text-neutral-900 mb-4">ملخص الفواتير</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-neutral-600">إجمالي الفواتير</span>
              <span className="font-bold text-neutral-900">{stats.totalInvoices}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-neutral-600">مدفوعة</span>
              <span className="font-bold text-success-600">{stats.paidInvoices}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-neutral-600">معلقة</span>
              <span className="font-bold text-warning-600">{stats.pendingInvoices}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-neutral-600">متأخرة</span>
              <span className="font-bold text-error-600">{stats.overdueInvoices}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-neutral-200">
          <h3 className="text-lg font-bold text-neutral-900 mb-4">الحسابات</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-neutral-600">إجمالي الحسابات</span>
              <span className="font-bold text-neutral-900">{stats.totalAccounts}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-neutral-600">قيود حديثة (30 يوم)</span>
              <span className="font-bold text-primary-600">{stats.recentJournalEntries}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-neutral-200">
          <h3 className="text-lg font-bold text-neutral-900 mb-4">المخزون</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-neutral-600">إجمالي المنتجات</span>
              <span className="font-bold text-neutral-900">{stats.totalProducts}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-neutral-600">منتجات نفذت</span>
              <span className={`font-bold ${stats.lowStockProducts > 0 ? 'text-error-600' : 'text-success-600'}`}>
                {stats.lowStockProducts}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section - Placeholder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6 border border-neutral-200">
          <h2 className="text-xl font-bold text-neutral-900 mb-4">الإيرادات والمصروفات الشهرية</h2>
          <div className="h-64 flex items-center justify-center text-neutral-500">
            <div className="text-center">
              <Package className="w-12 h-12 mx-auto mb-2 text-neutral-400" />
              <p>سيتم إضافة الرسم البياني بعد إضافة البيانات</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-neutral-200">
          <h2 className="text-xl font-bold text-neutral-900 mb-4">توزيع الحسابات</h2>
          <div className="h-64 flex items-center justify-center text-neutral-500">
            <div className="text-center">
              <FileText className="w-12 h-12 mx-auto mb-2 text-neutral-400" />
              <p>سيتم إضافة الرسم البياني بعد إضافة البيانات</p>
            </div>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      {stats.totalAccounts === 0 && (
        <div className="bg-info-50 border border-info-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-info-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-lg font-bold text-info-900 mb-2">مرحباً بك في النظام المحاسبي!</h3>
              <p className="text-info-700 mb-3">
                لبدء استخدام النظام، يرجى إعداد قاعدة البيانات أولاً:
              </p>
              <ol className="list-decimal list-inside space-y-2 text-info-700 mr-4">
                <li>افتح ملف <code className="bg-white px-2 py-1 rounded">SETUP_DATABASE.md</code></li>
                <li>اتبع الخطوات لتنفيذ سكريبت SQL في Supabase</li>
                <li>أنشئ مستخدم وشركة تجريبية</li>
                <li>قم بتسجيل الخروج وتسجيل الدخول مرة أخرى</li>
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DashboardPage
