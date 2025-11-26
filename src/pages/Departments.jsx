import { useEffect, useState } from 'react'
import { Plus, Edit2, Trash2, MapPin, DollarSign, AlertCircle, Users, Briefcase } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { formatCurrency } from '../lib/utils'
import { isDemoMode, mockDepartmentStats } from '../lib/mockData'
import Card from '../components/Card'
import Modal from '../components/Modal'
import { motion } from 'framer-motion'
import { containerVariants, itemVariants } from '../lib/animations'

export default function Departments() {
    const [departments, setDepartments] = useState([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingDepartment, setEditingDepartment] = useState(null)
    const [formData, setFormData] = useState({
        name: '',
        location: '',
        budget: '',
    })

    useEffect(() => {
        fetchDepartments()
    }, [])

    async function fetchDepartments() {
        try {
            if (isDemoMode) {
                setDepartments(mockDepartmentStats)
            } else {
                const { data, error } = await supabase
                    .from('v_department_stats')
                    .select('*')
                    .order('name')

                if (error) throw error
                setDepartments(data || [])
            }
        } catch (error) {
            console.error('Error fetching departments:', error)
        } finally {
            setLoading(false)
        }
    }

    async function handleSubmit(e) {
        e.preventDefault()

        try {
            if (isDemoMode) {
                if (editingDepartment) {
                    setDepartments(departments.map(dept =>
                        dept.id === editingDepartment.id ? { ...dept, ...formData, budget: parseFloat(formData.budget) } : dept
                    ))
                } else {
                    const newDept = {
                        ...formData,
                        id: Math.random().toString(36).substr(2, 9),
                        budget: parseFloat(formData.budget),
                        employee_count: 0,
                        average_salary: 0,
                        total_salary_expense: 0
                    }
                    setDepartments([...departments, newDept])
                }
                alert('Operation simulated in Demo Mode')
            } else {
                if (editingDepartment) {
                    const { error } = await supabase
                        .from('departments')
                        .update(formData)
                        .eq('id', editingDepartment.id)

                    if (error) throw error
                } else {
                    const { error } = await supabase
                        .from('departments')
                        .insert([formData])

                    if (error) throw error
                }
                fetchDepartments()
            }

            setIsModalOpen(false)
            resetForm()
        } catch (error) {
            console.error('Error saving department:', error)
            alert('Error saving department: ' + error.message)
        }
    }

    async function handleDelete(id) {
        if (!confirm('Are you sure you want to delete this department? This will unassign all employees from it.')) return

        try {
            if (isDemoMode) {
                setDepartments(departments.filter(dept => dept.id !== id))
                alert('Operation simulated in Demo Mode')
            } else {
                const { error } = await supabase
                    .from('departments')
                    .delete()
                    .eq('id', id)

                if (error) throw error
                fetchDepartments()
            }
        } catch (error) {
            console.error('Error deleting department:', error)
            alert('Error deleting department: ' + error.message)
        }
    }

    function openModal(dept = null) {
        if (dept) {
            setEditingDepartment(dept)
            setFormData({
                name: dept.name,
                location: dept.location,
                budget: dept.budget,
            })
        } else {
            resetForm()
        }
        setIsModalOpen(true)
    }

    function resetForm() {
        setEditingDepartment(null)
        setFormData({
            name: '',
            location: '',
            budget: '',
        })
    }

    function getDepartmentStats(deptId) {
        const dept = departments.find(d => d.id === deptId)
        if (!dept) return { employeeCount: 0, avgSalary: 0, totalExpense: 0, budgetUtilization: 0 }

        const employeeCount = dept.employee_count || 0
        const avgSalary = dept.average_salary || 0
        const totalExpense = dept.total_salary_expense || 0
        const budgetUtilization = dept.budget ? Math.round((totalExpense / dept.budget) * 100) : 0

        return { employeeCount, avgSalary, totalExpense, budgetUtilization }
    }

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
                            You're viewing sample data. Changes are simulated locally.
                        </p>
                    </div>
                </motion.div>
            )}

            {/* Header */}
            <motion.div
                variants={itemVariants}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
                <div>
                    <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">Departments</h1>
                    <p className="text-slate-500 dark:text-slate-400">Manage company departments and budgets</p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => openModal()}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-lg hover:shadow-blue-500/50 transition-all"
                >
                    <Plus size={20} />
                    Add Department
                </motion.button>
            </motion.div>

            {/* Department Grid */}
            <motion.div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                variants={containerVariants}
            >
                {departments.map((dept) => {
                    const stats = getDepartmentStats(dept.id)
                    return (
                        <Card key={dept.id} className="group" variants={itemVariants}>
                            <div className="flex items-start justify-between mb-6">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{dept.name}</h3>
                                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm">
                                        <MapPin size={14} />
                                        {dept.location}
                                    </div>
                                </div>
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <motion.button
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => openModal(dept)}
                                        className="p-2 hover:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg transition-colors"
                                    >
                                        <Edit2 size={16} />
                                    </motion.button>
                                    <motion.button
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => handleDelete(dept.id)}
                                        className="p-2 hover:bg-red-500/10 text-red-600 dark:text-red-400 rounded-lg transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </motion.button>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-blue-500/10 rounded-lg text-blue-600 dark:text-blue-400">
                                            <Users size={18} />
                                        </div>
                                        <span className="text-sm text-slate-500 dark:text-slate-400">Employees</span>
                                    </div>
                                    <span className="font-bold text-slate-900 dark:text-white">{stats.employeeCount}</span>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-green-500/10 rounded-lg text-green-600 dark:text-green-400">
                                            <DollarSign size={18} />
                                        </div>
                                        <span className="text-sm text-slate-500 dark:text-slate-400">Avg Salary</span>
                                    </div>
                                    <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(stats.avgSalary)}</span>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-purple-500/10 rounded-lg text-purple-600 dark:text-purple-400">
                                            <Briefcase size={18} />
                                        </div>
                                        <span className="text-sm text-slate-500 dark:text-slate-400">Total Expense</span>
                                    </div>
                                    <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(stats.totalExpense)}</span>
                                </div>

                                <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-slate-500 dark:text-slate-400">Budget Utilization</span>
                                        <span className={`font-medium ${stats.budgetUtilization > 90 ? 'text-red-500 dark:text-red-400' : 'text-green-500 dark:text-green-400'
                                            }`}>
                                            {stats.budgetUtilization}%
                                        </span>
                                    </div>
                                    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                        <motion.div
                                            className={`h-full rounded-full ${stats.budgetUtilization > 90 ? 'bg-red-500' : 'bg-green-500'
                                                }`}
                                            initial={{ width: 0 }}
                                            animate={{ width: `${Math.min(stats.budgetUtilization, 100)}%` }}
                                            transition={{ duration: 1, ease: "easeOut" }}
                                        />
                                    </div>
                                    <div className="flex justify-between text-xs text-slate-400 mt-1">
                                        <span>{formatCurrency(stats.totalExpense)}</span>
                                        <span>Budget: {formatCurrency(dept.budget)}</span>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    )
                })}
            </motion.div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingDepartment ? 'Edit Department' : 'Add New Department'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Department Name</label>
                        <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Location</label>
                        <input
                            type="text"
                            required
                            value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                            className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Annual Budget</label>
                        <input
                            type="number"
                            required
                            value={formData.budget}
                            onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                            className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div className="flex gap-3 pt-4">
                        <button
                            type="submit"
                            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-lg hover:shadow-blue-500/50 transition-all"
                        >
                            {editingDepartment ? 'Update Department' : 'Add Department'}
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="px-6 py-3 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-white rounded-lg hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </Modal>
        </motion.div>
    )
}
