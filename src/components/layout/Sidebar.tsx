import React from 'react'
import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  BookOpen, 
  Package, 
  FileText, 
  Users, 
  BarChart3, 
  Settings 
} from 'lucide-react'

const Sidebar: React.FC = () => {
  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'لوحة المعلومات' },
    {
      label: 'المحاسبة',
      icon: BookOpen,
      children: [
        { path: '/accounting/accounts', label: 'الحسابات' },
        { path: '/accounting/journal-entries', label: 'قيود اليومية' },
      ],
    },
    {
      label: 'المخزون',
      icon: Package,
      children: [
        { path: '/inventory/products', label: 'المنتجات' },
        { path: '/inventory/invoices', label: 'الفواتير' },
      ],
    },
    {
      label: 'الموارد البشرية',
      icon: Users,
      children: [
        { path: '/hr/employees', label: 'الموظفين' },
        { path: '/hr/payroll', label: 'الرواتب' },
      ],
    },
    { path: '/reports', icon: BarChart3, label: 'التقارير' },
    { path: '/settings', icon: Settings, label: 'الإعدادات' },
  ]

  const [expandedSections, setExpandedSections] = React.useState<string[]>(['المحاسبة', 'المخزون', 'الموارد البشرية'])

  const toggleSection = (label: string) => {
    setExpandedSections((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    )
  }

  return (
    <aside className="fixed right-0 top-16 h-[calc(100vh-4rem)] w-64 bg-white border-l border-neutral-200 overflow-y-auto">
      <nav className="p-4 space-y-2">
        {navItems.map((item, index) => (
          <div key={index}>
            {'path' in item ? (
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary-600 font-semibold'
                      : 'text-neutral-700 hover:bg-neutral-100'
                  }`
                }
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </NavLink>
            ) : (
              <>
                <button
                  onClick={() => toggleSection(item.label)}
                  className="w-full flex items-center justify-between px-4 py-3 text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                  <svg
                    className={`w-4 h-4 transition-transform ${
                      expandedSections.includes(item.label) ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {expandedSections.includes(item.label) && (
                  <div className="mr-4 mt-1 space-y-1">
                    {item.children?.map((child, childIndex) => (
                      <NavLink
                        key={childIndex}
                        to={child.path}
                        className={({ isActive }) =>
                          `block px-4 py-2 rounded-lg text-sm transition-colors ${
                            isActive
                              ? 'bg-primary-50 text-primary-600 font-semibold'
                              : 'text-neutral-600 hover:bg-neutral-100'
                          }`
                        }
                      >
                        {child.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
