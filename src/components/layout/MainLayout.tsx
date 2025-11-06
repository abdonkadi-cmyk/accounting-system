import React from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

const MainLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-neutral-50">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 mr-64 mt-16 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default MainLayout
