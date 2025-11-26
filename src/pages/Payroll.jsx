import { useEffect, useState } from 'react'
import { DollarSign, Calendar, CheckCircle, AlertCircle, Play, Trash2, Edit2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { formatCurrency } from '../lib/utils'
import { isDemoMode, mockPayrollRecords, mockEmployees } from '../lib/mockData'
import Card from '../components/Card'
import StatCard from '../components/StatCard'
import Modal from '../components/Modal'
import { motion, AnimatePresence } from 'framer-motion'
import { containerVariants, itemVariants } from '../lib/animations'

export default function Payroll() {
    const [payrollRecords, setPayrollRecords] = useState([])
    const [loading, setLoading] = useState(true)
    const [processing, setProcessing] = useState(false)
    const [stats, setStats] = useState({
        totalPaid: 0,
        avgPayment: 0,
        lastPayDate: 'N/A'
    })
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingRecord, setEditingRecord] = useState(null)
    const [formData, setFormData] = useState({
        bonus: 0,
        deductions: 0
    })

    useEffect(() => {
        fetchPayrollData()
    }, [])

    async function fetchPayrollData() {
        try {
            if (isDemoMode) {
                setPayrollRecords(mockPayrollRecords)
                calculateStats(mockPayrollRecords)
            } else {
                const { data, error } = await supabase
                    .from('payroll')
                    .select(`
                        *,
                        employees (
                            first_name,
                            last_name,
                            department_id,
                            departments (name)
                        )
                    `)
                    .order('pay_date', { ascending: false })

                if (error) throw error
                setPayrollRecords(data || [])
                calculateStats(data || [])
            }
        } catch (error) {
            console.error('Error fetching payroll:', error)
        } finally {
            setLoading(false)
        }
    }

    function calculateStats(records) {
        if (!records.length) {
            setStats({
                totalPaid: 0,
                avgPayment: 0,
                lastPayDate: 'N/A'
            })
            return
        }

        const totalPaid = records.reduce((sum, r) => sum + r.net_pay, 0)
        const avgPayment = Math.round(totalPaid / records.length)
        const lastPayDate = new Date(records[0].pay_date).toLocaleDateString()

        setStats({ totalPaid, avgPayment, lastPayDate })
    }

    async function processPayroll() {
        if (!confirm('Are you sure you want to process payroll for all active employees?')) return

        setProcessing(true)
        try {
            if (isDemoMode) {
                // Simulate processing
                await new Promise(resolve => setTimeout(resolve, 1500))
                const newRecords = mockEmployees
                    .filter(e => e.status === 'Active')
                    .map(e => ({
                        id: Math.random().toString(36).substr(2, 9),
                        employee_id: e.id,
                        pay_date: new Date().toISOString().split('T')[0],
                        base_salary: e.salary,
                        bonus: 0,
                        deductions: 0,
                        net_pay: e.salary,
                        employees: {
                            first_name: e.first_name,
                            last_name: e.last_name,
                            departments: { name: e.department_name }
                        }
                    }))

                const updatedRecords = [...newRecords, ...payrollRecords]
                setPayrollRecords(updatedRecords)
                calculateStats(updatedRecords)
                alert('Payroll processed successfully (Demo Mode)')
            } else {
                const { error } = await supabase.rpc('process_payroll', {
                    p_pay_date: new Date().toISOString().split('T')[0]
                })

                if (error) throw error
                await fetchPayrollData()
                alert('Payroll processed successfully')
            }
        } catch (error) {
            console.error('Error processing payroll:', error)
            alert('Error processing payroll: ' + error.message)
        } finally {
            setProcessing(false)
        }
    }

    async function clearHistory() {
        if (!confirm('Are you sure you want to clear ALL payroll history? This action cannot be undone.')) return

        try {
            if (isDemoMode) {
                setPayrollRecords([])
                setStats({ totalPaid: 0, avgPayment: 0, lastPayDate: 'N/A' })
                alert('History cleared (Demo Mode)')
            } else {
                const { error } = await supabase
                    .from('payroll')
                    .delete()
                    .neq('id', '00000000-0000-0000-0000-000000000000') // Delete all

                if (error) throw error
                await fetchPayrollData()
                alert('Payroll history cleared')
            }
        } catch (error) {
            console.error('Error clearing history:', error)
            alert('Error clearing history: ' + error.message)
        }
    }

    function openAdjustModal(record) {
        setEditingRecord(record)
        setFormData({
            bonus: record.bonus || 0,
            deductions: record.deductions || 0
        })
        setIsModalOpen(true)
    }

    async function handleAdjustSubmit(e) {
        e.preventDefault()

        try {
            const bonus = parseFloat(formData.bonus) || 0
            const deductions = parseFloat(formData.deductions) || 0

            if (isDemoMode) {
                const updatedRecords = payrollRecords.map(r => {
                    if (r.id === editingRecord.id) {
                        return {
                            ...r,
                            bonus,
                            deductions,
                            net_pay: r.base_salary + bonus - deductions
                        }
                    }
                    return r
                })
                setPayrollRecords(updatedRecords)
                calculateStats(updatedRecords)
                alert('Record updated (Demo Mode)')
            } else {
                const { error } = await supabase
                    .from('payroll')
                    .update({ bonus, deductions })
                    .eq('id', editingRecord.id)

                if (error) throw error
                await fetchPayrollData()
            }
            setIsModalOpen(false)
            setEditingRecord(null)
        } catch (error) {
            console.error('Error updating record:', error)
            alert('Error updating record: ' + error.message)
        }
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
                    <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">Payroll</h1>
                    <p className="text-slate-500 dark:text-slate-400">Process and manage employee salaries</p>
                </div>
                <div className="flex gap-3">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={clearHistory}
                        className="flex items-center gap-2 px-6 py-3 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-white rounded-lg hover:bg-slate-300 dark:hover:bg-slate-700 transition-all"
                    >
                        <Trash2 size={20} />
                        Clear History
                    </motion.button>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={processPayroll}
                        disabled={processing}
                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:shadow-lg hover:shadow-green-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {processing ? (
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        ) : (
                            <Play size={20} />
                        )}
                        Process Payroll
                    </motion.button>
                </div>
            </motion.div>

            {/* Stats Grid */}
            <motion.div
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
                variants={containerVariants}
            >
                <StatCard
                    icon={DollarSign}
                    label="Total Paid (All Time)"
                    value={formatCurrency(stats.totalPaid)}
                    color="green"
                    variants={itemVariants}
                />
                <StatCard
                    icon={Calendar}
                    label="Last Pay Date"
                    value={stats.lastPayDate}
                    color="blue"
                    variants={itemVariants}
                />
                <StatCard
                    icon={CheckCircle}
                    label="Average Payment"
                    value={formatCurrency(stats.avgPayment)}
                    color="purple"
                    variants={itemVariants}
                />
            </motion.div>

            {/* Payroll Records */}
            <Card variants={itemVariants}>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Recent Payments</h3>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-700">
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Date</th>
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Employee</th>
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Department</th>
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Base Salary</th>
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Bonus</th>
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Deductions</th>
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Net Pay</th>
                                <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <AnimatePresence>
                                {payrollRecords.map((record, index) => (
                                    <motion.tr
                                        key={record.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                                    >
                                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                                            {new Date(record.pay_date).toLocaleDateString()}
                                        </td>
                                        <td className="py-3 px-4">
                                            <span className="font-medium text-slate-900 dark:text-white">
                                                {record.employees?.first_name} {record.employees?.last_name}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                                            {record.employees?.departments?.name || 'N/A'}
                                        </td>
                                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                                            {formatCurrency(record.base_salary)}
                                        </td>
                                        <td className="py-3 px-4 text-green-600 dark:text-green-400">
                                            +{formatCurrency(record.bonus)}
                                        </td>
                                        <td className="py-3 px-4 text-red-600 dark:text-red-400">
                                            -{formatCurrency(record.deductions)}
                                        </td>
                                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                                            {formatCurrency(record.net_pay)}
                                        </td>
                                        <td className="py-3 px-4">
                                            <motion.button
                                                whileHover={{ scale: 1.1 }}
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => openAdjustModal(record)}
                                                className="p-2 hover:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg transition-colors"
                                                title="Adjust Payment"
                                            >
                                                <Edit2 size={16} />
                                            </motion.button>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                    {payrollRecords.length === 0 && (
                        <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                            No payroll records found. Click "Process Payroll" to generate data.
                        </div>
                    )}
                </div>
            </Card>

            {/* Adjust Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Adjust Payment"
            >
                <form onSubmit={handleAdjustSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Bonus</label>
                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={formData.bonus}
                            onChange={(e) => setFormData({ ...formData, bonus: e.target.value })}
                            className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Deductions</label>
                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={formData.deductions}
                            onChange={(e) => setFormData({ ...formData, deductions: e.target.value })}
                            className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div className="flex gap-3 pt-4">
                        <button
                            type="submit"
                            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-lg hover:shadow-blue-500/50 transition-all"
                        >
                            Save Changes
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
