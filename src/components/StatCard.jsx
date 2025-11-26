import Card from './Card'

export default function StatCard({ icon: Icon, label, value, trend, color = 'blue', ...props }) {
    const colors = {
        blue: 'text-blue-500 dark:text-blue-400',
        green: 'text-green-500 dark:text-green-400',
        purple: 'text-purple-500 dark:text-purple-400',
        orange: 'text-orange-500 dark:text-orange-400',
    }

    return (
        <Card hover {...props}>
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">{label}</p>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{value}</h3>
                    {trend && (
                        <p className={`text-xs mt-2 ${trend >= 0 ? 'text-green-500 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                            {trend > 0 ? '+' : ''}{trend}% from last month
                        </p>
                    )}
                </div>
                <div className={`p-3 rounded-xl bg-slate-100 dark:bg-white/5 ${colors[color]}`}>
                    <Icon size={24} />
                </div>
            </div>
        </Card>
    )
}
