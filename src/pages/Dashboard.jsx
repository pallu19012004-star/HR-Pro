import { useEffect, useState } from 'react'
import { Users, Building2, DollarSign, TrendingUp, AlertCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { isDemoMode, mockEmployees, mockDepartmentStats } from '../lib/mockData'
import { formatCurrency } from '../lib/utils'
import StatCard from '../components/StatCard'
import Card from '../components/Card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { motion } from 'framer-motion'
import { containerVariants, itemVariants } from '../lib/animations'

export default function Dashboard() {
    const [stats, setStats] = useState({
        totalEmployees: 0,
        totalDepartments: 0,
        avgSalary: 0,
        totalPayroll: 0,
    })
    const [deptStats, setDeptStats] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchDashboardData()
    }, [])

    async function fetchDashboardData() {
        try {
            if (isDemoMode) {
                // Use mock data
                const activeEmployees = mockEmployees.filter(e => e.status === 'Active')
                setStats({
                    totalEmployees: activeEmployees.length,
                    totalDepartments: mockDepartmentStats.length,
                    avgSalary: activeEmployees.length
                        ? Math.round(activeEmployees.reduce((sum, e) => sum + e.salary, 0) / activeEmployees.length)
                        : 0,
                    totalPayroll: activeEmployees.reduce((sum, e) => sum + e.salary, 0),
                })
                setDeptStats(mockDepartmentStats)
            } else {
                // Fetch from Supabase
                const { data: employees } = await supabase
                    .from('employees')
                    .select('salary, status')
                    .eq('status', 'Active')

                const { data: departments } = await supabase
                    .from('departments')
                    .select('id')

                const { data: deptStatsData } = await supabase
                    .from('v_department_stats')
                    .select('*')

                setStats({
                    totalEmployees: employees?.length || 0,
                    totalDepartments: departments?.length || 0,
                    avgSalary: employees?.length
                        ? Math.round(employees.reduce((sum, e) => sum + parseFloat(e.salary), 0) / employees.length)
                        : 0,
                    totalPayroll: employees?.length
                        ? employees.reduce((sum, e) => sum + parseFloat(e.salary), 0)
                        : 0,
                })

                setDeptStats(deptStatsData || [])
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error)
        } finally {
            setLoading(false)
        }
    }

    const COLORS = ['#3b82f6', '#06b6d4', '#8b5cf6', '#f59e0b']

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        )
    }

    return (
        <motion.div
            className="p-8 space-y-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
        >
            {/* Demo Mode Banner */}
            {isDemoMode && (
                <motion.div
                    variants={itemVariants}
                    className="glass border-2 border-yellow-500/50 rounded-xl p-4 flex items-start gap-3"
                >
                    <AlertCircle className="text-yellow-500 dark:text-yellow-400 flex-shrink-0 mt-0.5" size={20} />
                    <div>
                        <h3 className="text-yellow-600 dark:text-yellow-400 font-semibold mb-1">Demo Mode Active</h3>
                        <p className="text-slate-600 dark:text-slate-300 text-sm">
                            You're viewing sample data. Connect Supabase to see real data.
                        </p>
                    </div>
                </motion.div>
            )}

            {/* Header */}
            <motion.div variants={itemVariants}>
                <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">Dashboard</h1>
                <p className="text-slate-500 dark:text-slate-400">Welcome to your HR overview</p>
            </motion.div>

            {/* Stats Grid */}
            <motion.div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                variants={containerVariants}
            >
                <StatCard
                    variants={itemVariants}
                    icon={Users}
                    label="Total Employees"
                    value={stats.totalEmployees}
                    trend={12}
                    color="blue"
                />
                <StatCard
                    variants={itemVariants}
                    icon={Building2}
                    label="Departments"
                    value={stats.totalDepartments}
                    color="purple"
                />
                <StatCard
                    variants={itemVariants}
                    icon={DollarSign}
                    label="Average Salary"
                    value={formatCurrency(stats.avgSalary)}
                    trend={5}
                    color="green"
                />
                <StatCard
                    variants={itemVariants}
                    icon={TrendingUp}
                    label="Total Payroll"
                    value={formatCurrency(stats.totalPayroll)}
                    trend={-2}
                    color="orange"
                />
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Employee Distribution Chart */}
                <Card variants={itemVariants}>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Employee Distribution</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={deptStats}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#475569" opacity={0.1} />
                                <XAxis
                                    dataKey="name"
                                    stroke="#64748b"
                                    tick={{ fill: '#64748b' }}
                                />
                                <YAxis
                                    stroke="#64748b"
                                    tick={{ fill: '#64748b' }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '12px',
                                        color: '#fff'
                                    }}
                                />
                                <Bar dataKey="employee_count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Salary Distribution Chart */}
                <Card variants={itemVariants}>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Salary Distribution</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={deptStats}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="total_salary_expense"
                                >
                                    {deptStats.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value) => formatCurrency(value)}
                                    contentStyle={{
                                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '12px',
                                        color: '#fff'
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>

            {/* Department Overview */}
            <Card variants={itemVariants}>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Department Overview</h3>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-700">
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Department</th>
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Employees</th>
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Avg Salary</th>
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Total Expense</th>
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {deptStats.map((dept, index) => (
                                <motion.tr
                                    key={dept.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                                >
                                    <td className="py-3 px-4 text-slate-900 dark:text-white font-medium">{dept.name}</td>
                                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{dept.employee_count}</td>
                                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{formatCurrency(dept.average_salary)}</td>
                                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{formatCurrency(dept.total_salary_expense)}</td>
                                    <td className="py-3 px-4">
                                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20">
                                            Active
                                        </span>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </motion.div>
    )
}
