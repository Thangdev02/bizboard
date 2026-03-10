import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Box } from '@mui/material'
import Sidebar from './Sidebar'
import TopHeader from './TopHeader'

const MainLayout = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)

  return (
    <Box className="flex h-screen bg-background">
      <Sidebar
        collapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed((prev) => !prev)}
      />

      <Box className="flex flex-1 flex-col">
        <TopHeader
          collapsed={isSidebarCollapsed}
          onToggleSidebar={() => setIsSidebarCollapsed((prev) => !prev)}
        />
        <Box
          component="main"
          className="flex-1 overflow-y-auto px-4 py-6 md:px-8"
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}

export default MainLayout

