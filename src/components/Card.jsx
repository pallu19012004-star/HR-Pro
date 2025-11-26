import { motion } from 'framer-motion'

export default function Card({ children, className = '', hover = false, ...props }) {
    return (
        <motion.div
            className={`glass rounded-2xl p-6 border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-white/5 ${hover ? 'hover:bg-white/80 dark:hover:bg-white/10 transition-colors duration-300' : ''
                } ${className}`}
            {...props}
        >
            {children}
        </motion.div>
    )
}
