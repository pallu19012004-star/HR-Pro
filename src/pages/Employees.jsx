import { useEffect, useState } from 'react'
import { Plus, Edit2, Trash2, Search, AlertCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { formatCurrency } from '../lib/utils'
import { isDemoMode, mockEmployees, mockDepartments } from '../lib/mockData'
import Card from '../components/Card'
import Modal from '../components/Modal'
import { motion, AnimatePresence } from 'framer-motion'
import { containerVariants, itemVariants } from '../lib/animations'

export default function Employees() {
    const [employees, setEmployees] = useState([])
    const [departments, setDepartments] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingEmployee, setEditingEmployee] = useState(null)
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        department_id: '',
        job_title: '',
        salary: '',
        status: 'Active',
    })

    useEffect(() => {
        fetchEmployees()
        fetchDepartments()
    }, [])

    async function fetchEmployees() {
        try {
            if (isDemoMode) {
                setEmployees(mockEmployees)
            } else {
                const { data, error } = await supabase
                    .from('v_employee_details')
                    .select('*')
                    .order('first_name')

                if (error) throw error
                setEmployees(data || [])
            }
        } catch (error) {
            console.error('Error fetching employees:', error)
        } finally {
            setLoading(false)
        }
    }

    async function fetchDepartments() {
        try {
            if (isDemoMode) {
                setDepartments(mockDepartments)
            } else {
                const { data, error } = await supabase
                    .from('departments')
                    .select('*')
                    .order('name')

                if (error) throw error
                setDepartments(data || [])
            }
        } catch (error) {
            console.error('Error fetching departments:', error)
        }
    }

    async function handleSubmit(e) {
        e.preventDefault()

        // Prepare data for submission
        const submissionData = {
            ...formData,
            department_id: formData.department_id || null,
            salary: parseFloat(formData.salary)
        }

        try {
            if (isDemoMode) {
                // Simulate update in demo mode
                if (editingEmployee) {
                    setEmployees(employees.map(emp =>
                        emp.id === editingEmployee.id ? { ...emp, ...submissionData } : emp
                    ))
                } else {
                    const newEmployee = {
                        ...submissionData,
                        id: Math.random().toString(36).substr(2, 9),
                        department_name: departments.find(d => d.id === submissionData.department_id)?.name
                    }
                    setEmployees([...employees, newEmployee])
                }
                alert('Operation simulated in Demo Mode')
            } else {
                if (editingEmployee) {
                    // Update existing employee
                    const { error } = await supabase
                        .from('employees')
                        .update(submissionData)
                        .eq('id', editingEmployee.id)

                    if (error) throw error
                } else {
                    // Create new employee
                    const { error } = await supabase
                        .from('employees')
                        .insert([submissionData])

                    if (error) throw error
                }
                fetchEmployees()
            }

            setIsModalOpen(false)
            resetForm()
        } catch (error) {
            console.error('Error saving employee:', error)
            alert('Error saving employee: ' + error.message)
        }
    }

    async function handleDelete(id) {
        if (!confirm('Are you sure you want to delete this employee?')) return

        try {
            if (isDemoMode) {
                setEmployees(employees.filter(emp => emp.id !== id))
                alert('Operation simulated in Demo Mode')
            } else {
                const { error } = await supabase
                    .from('employees')
                    .delete()
                    .eq('id', id)

                if (error) throw error
                fetchEmployees()
            }
        } catch (error) {
            console.error('Error deleting employee:', error)
            alert('Error deleting employee: ' + error.message)
        }
    }

    function openModal(employee = null) {
        if (employee) {
            setEditingEmployee(employee)
            setFormData({
                first_name: employee.first_name,
                last_name: employee.last_name,
                email: employee.email,
                phone: employee.phone || '',
                department_id: employee.department_id || '',
                job_title: employee.job_title,
                salary: employee.salary,
                status: employee.status,
            })
        } else {
            resetForm()
        }
        setIsModalOpen(true)
    }

    function resetForm() {
        setEditingEmployee(null)
        setFormData({
            first_name: '',
            last_name: '',
            email: '',
            phone: '',
            department_id: '',
            job_title: '',
            salary: '',
            status: 'Active',
        })
    }

    const filteredEmployees = employees.filter(
        (emp) =>
            emp.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.job_title?.toLowerCase().includes(searchTerm.toLowerCase())
    )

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
                    <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">Employees</h1>
                    <p className="text-slate-500 dark:text-slate-400">Manage your workforce</p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => openModal()}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-lg hover:shadow-blue-500/50 transition-all"
                >
                    <Plus size={20} />
                    Add Employee
                </motion.button>
            </motion.div>

            {/* Search and Filter */}
            <motion.div
                variants={itemVariants}
                className="flex items-center gap-4 bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700"
            >
                <Search className="text-slate-400" size={20} />
                <input
                    type="text"
                    placeholder="Search employees..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-transparent border-none focus:outline-none text-slate-900 dark:text-white w-full placeholder-slate-400"
                />
            </motion.div>

            {/* Employee List */}
            <Card variants={itemVariants}>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-700">
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Name</th>
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Role</th>
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Department</th>
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Status</th>
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Salary</th>
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <AnimatePresence>
                                {filteredEmployees.map((employee, index) => (
                                    <motion.tr
                                        key={employee.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                                    >
                                        <td className="py-3 px-4">
                                            <div>
                                                <p className="font-medium text-slate-900 dark:text-white">
                                                    {employee.first_name} {employee.last_name}
                                                </p>
                                                <p className="text-sm text-slate-500 dark:text-slate-400">{employee.email}</p>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{employee.job_title}</td>
                                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                                            {employee.department_name || 'Unassigned'}
                                        </td>
                                        <td className="py-3 px-4">
                                            <span
                                                className={`px-2 py-1 rounded-full text-xs font-medium border ${employee.status === 'Active'
                                                    ? 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20'
                                                    : employee.status === 'On Leave'
                                                        ? 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20'
                                                        : 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
                                                    }`}
                                            >
                                                {employee.status}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                                            {formatCurrency(employee.salary)}
                                        </td>
                                        <td className="py-3 px-4">
                                            <div className="flex gap-2">
                                                <motion.button
                                                    whileHover={{ scale: 1.1 }}
                                                    whileTap={{ scale: 0.9 }}
                                                    onClick={() => openModal(employee)}
                                                    className="p-2 hover:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg transition-colors"
                                                >
                                                    <Edit2 size={16} />
                                                </motion.button>
                                                <motion.button
                                                    whileHover={{ scale: 1.1 }}
                                                    whileTap={{ scale: 0.9 }}
                                                    onClick={() => handleDelete(employee.id)}
                                                    className="p-2 hover:bg-red-500/10 text-red-600 dark:text-red-400 rounded-lg transition-colors"
                                                >
                                                    <Trash2 size={16} />
                                                </motion.button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                    {filteredEmployees.length === 0 && (
                        <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                            No employees found.
                        </div>
                    )}
                </div>
            </Card>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingEmployee ? 'Edit Employee' : 'Add New Employee'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">First Name</label>
                            <input
                                type="text"
                                required
                                value={formData.first_name}
                                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Last Name</label>
                            <input
                                type="text"
                                required
                                value={formData.last_name}
                                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                        <input
                            type="email"
                            required
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Phone</label>
                        <input
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Department</label>
                            <select
                                value={formData.department_id}
                                onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Select Department</option>
                                {departments.map((dept) => (
                                    <option key={dept.id} value={dept.id}>
                                        {dept.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Job Title</label>
                            <input
                                type="text"
                                required
                                value={formData.job_title}
                                onChange={(e) => setFormData({ ...formData, job_title: e.target.value })}
                                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Salary</label>
                            <input
                                type="number"
                                required
                                value={formData.salary}
                                onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status</label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="Active">Active</option>
                                <option value="On Leave">On Leave</option>
                                <option value="Terminated">Terminated</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex gap-3 pt-4">
                        <button
                            type="submit"
                            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-lg hover:shadow-blue-500/50 transition-all"
                        >
                            {editingEmployee ? 'Update Employee' : 'Add Employee'}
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
