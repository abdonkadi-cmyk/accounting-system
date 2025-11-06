import React from 'react'
import { Bell, User, LogOut } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

const Header: React.FC = () => {
  const { profile, signOut } = useAuth()

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-neutral-200 z-40">
      <div className="flex items-center justify-between h-full px-6">
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-neutral-100 rounded-lg">
            <Bell className="w-5 h-5 text-neutral-600" />
          </button>
        </div>

        <div className="flex-1 text-center">
          <h1 className="text-2xl font-bold text-primary-600">النظام المحاسبي المتكامل</h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-semibold text-neutral-800">{profile?.full_name || 'المستخدم'}</p>
            <p className="text-xs text-neutral-500">{profile?.role === 'admin' ? 'مسؤول' : 'محاسب'}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-primary-600" />
            </div>
            <button
              onClick={signOut}
              className="p-2 hover:bg-neutral-100 rounded-lg text-neutral-600 hover:text-primary-600"
              title="تسجيل الخروج"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
