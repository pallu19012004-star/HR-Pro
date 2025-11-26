import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, Building2, Receipt, Menu, X, Sun, Moon, LogOut } from 'lucide-react'
import { useState } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import { useAuth } from '../contexts/AuthContext'
import { motion, AnimatePresence } from 'framer-motion'
import ChatBot from './ChatBot'

export default function Layout() {
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const location = useLocation()
    const navigate = useNavigate()
    const { theme, toggleTheme } = useTheme()
    const { user, role, logout } = useAuth()

    const handleLogout = async () => {
        await logout()
        navigate('/login')
    }

    const allNavItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', roles: ['Employee', 'HR', 'Admin'] },
        { icon: Users, label: 'Employees', path: '/employees', roles: ['HR', 'Admin', 'Employee'] }, // Let employees see directory
        { icon: Building2, label: 'Departments', path: '/departments', roles: ['HR', 'Admin'] },
        { icon: Receipt, label: 'Payroll', path: '/payroll', roles: ['HR', 'Admin'] },
    ]

    const navItems = allNavItems.filter(item => item.roles.includes(role || 'Employee'))

    const sidebarVariants = {
        expanded: { width: "16rem" },
        collapsed: { width: "5rem" },
        mobileOpen: { x: 0, width: "16rem" },
        mobileClosed: { x: "-100%" }
    }

    return (
        <div className="flex min-h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
            {/* Sidebar */}
            <motion.aside
                initial={false}
                animate={
                    window.innerWidth < 1024
                        ? sidebarOpen ? "mobileOpen" : "mobileClosed"
                        : sidebarOpen ? "expanded" : "collapsed"
                }
                variants={sidebarVariants}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="fixed lg:static inset-y-0 left-0 z-50 h-screen glass border-r border-slate-200 dark:border-slate-700 flex flex-col"
            >
                <div className="h-full flex flex-col">
                    {/* Logo */}
                    <div className={`p-6 flex items-center ${sidebarOpen ? 'justify-between' : 'justify-center'}`}>
                        <AnimatePresence mode="wait">
                            {sidebarOpen && (
                                <motion.h1
                                    initial={{ opacity: 0, width: 0 }}
                                    animate={{ opacity: 1, width: "auto" }}
                                    exit={{ opacity: 0, width: 0 }}
                                    className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent whitespace-nowrap overflow-hidden"
                                >
                                    HR Pro
                                </motion.h1>
                            )}
                        </AnimatePresence>
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors hidden lg:block"
                        >
                            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto no-scrollbar">
                        {navItems.map((item) => {
                            const isActive = location.pathname === item.path
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className="block"
                                >
                                    <motion.div
                                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden ${isActive
                                            ? 'text-white shadow-lg shadow-blue-500/20'
                                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                                            }`}
                                    >
                                        {isActive && (
                                            <motion.div
                                                layoutId="activeNav"
                                                className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-600"
                                                initial={false}
                                                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                            />
                                        )}
                                        <item.icon size={20} className={`relative z-10 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-white'}`} />
                                        <AnimatePresence mode="wait">
                                            {sidebarOpen && (
                                                <motion.span
                                                    initial={{ opacity: 0, width: 0 }}
                                                    animate={{ opacity: 1, width: "auto" }}
                                                    exit={{ opacity: 0, width: 0 }}
                                                    className="font-medium relative z-10 whitespace-nowrap overflow-hidden"
                                                >
                                                    {item.label}
                                                </motion.span>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                </Link>
                            )
                        })}
                    </nav>

                    {/* Theme Toggle & User Profile */}
                    <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
                        <button
                            onClick={toggleTheme}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white ${!sidebarOpen && 'justify-center'
                                }`}
                        >
                            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                            <AnimatePresence>
                                {sidebarOpen && (
                                    <motion.span
                                        initial={{ opacity: 0, width: 0 }}
                                        animate={{ opacity: 1, width: "auto" }}
                                        exit={{ opacity: 0, width: 0 }}
                                        className="whitespace-nowrap overflow-hidden"
                                    >
                                        {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </button>

                        <div className={`flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-100 dark:bg-white/5 ${!sidebarOpen && 'justify-center'}`}>
                            <div className="w-8 h-8 min-w-[2rem] rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
                                {user?.email?.[0].toUpperCase() || 'U'}
                            </div>
                            <AnimatePresence>
                                {sidebarOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, width: 0 }}
                                        animate={{ opacity: 1, width: "auto" }}
                                        exit={{ opacity: 0, width: 0 }}
                                        className="overflow-hidden whitespace-nowrap flex-1"
                                    >
                                        <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                                            {user?.user_metadata?.first_name || 'User'}
                                        </p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                            {role}
                                        </p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                            {sidebarOpen && (
                                <button
                                    onClick={handleLogout}
                                    className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-500 transition-colors"
                                    title="Logout"
                                >
                                    <LogOut size={16} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </motion.aside>

            {/* Mobile Menu Button */}
            <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden fixed top-4 left-4 z-40 p-2 rounded-lg bg-slate-800 text-white shadow-lg"
            >
                <Menu size={24} />
            </button>

            {/* Main Content */}
            <main className="flex-1 min-w-0 h-screen overflow-y-auto relative">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={location.pathname}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        className="p-4 lg:p-8 pb-24"
                    >
                        <Outlet />
                    </motion.div>
                </AnimatePresence>
            </main>

            {/* AskHR Chatbot */}
            <ChatBot />
        </div>
    )
}
