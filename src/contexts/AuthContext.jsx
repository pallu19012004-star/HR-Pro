import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { isDemoMode, mockEmployees } from '../lib/mockData'

const AuthContext = createContext({})

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [role, setRole] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (isDemoMode) {
            // Check local storage for mock session
            const storedUser = localStorage.getItem('demo_user')
            if (storedUser) {
                const parsedUser = JSON.parse(storedUser)
                setUser(parsedUser)
                setRole(parsedUser.role || 'Employee')
            }
            setLoading(false)
        } else {
            // Check active Supabase session
            supabase.auth.getSession().then(({ data: { session } }) => {
                setUser(session?.user ?? null)
                if (session?.user) {
                    fetchUserRole(session.user.id, session.user.email)
                } else {
                    setLoading(false)
                }
            })

            const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
                setUser(session?.user ?? null)
                if (session?.user) {
                    fetchUserRole(session.user.id, session.user.email)
                } else {
                    setRole(null)
                    setLoading(false)
                }
            })

            return () => subscription.unsubscribe()
        }
    }, [])

    async function fetchUserRole(userId, email) {
        try {
            // 1. Check user metadata first (available immediately after signup)
            const { data: { session } } = await supabase.auth.getSession()
            const metaRole = session?.user?.user_metadata?.role

            // 2. Try to find employee by user_id in DB
            let dbRole = null
            try {
                let { data, error } = await supabase
                    .from('employees')
                    .select('role')
                    .eq('user_id', userId)
                    .single()

                if (!data && email) {
                    const { data: emailData } = await supabase
                        .from('employees')
                        .select('role')
                        .eq('email', email)
                        .single()
                    data = emailData
                }
                dbRole = data?.role
            } catch (err) {
                console.warn('Error fetching role from DB (table/column might be missing):', err)
            }

            // Prioritize DB role if it exists (allows promoting users), otherwise use metadata
            setRole(dbRole || metaRole || 'Employee')
        } catch (error) {
            console.error('Error in fetchUserRole:', error)
            setRole('Employee')
        } finally {
            setLoading(false)
        }
    }

    async function login(email, password) {
        if (isDemoMode) {
            // Mock Login
            const mockUser = mockEmployees.find(e => e.email === email)
            if (mockUser) {
                // Simple password check simulation (accept any password for demo if email exists)
                // Or we could enforce a mock password. Let's just accept it.
                const userObj = { id: mockUser.id, email: mockUser.email, role: 'Admin' } // Default to Admin for demo
                setUser(userObj)
                setRole('Admin')
                localStorage.setItem('demo_user', JSON.stringify(userObj))
                return { data: { user: userObj }, error: null }
            } else {
                return { data: null, error: { message: 'Invalid login credentials (Demo: Try john.doe@company.com)' } }
            }
        } else {
            return supabase.auth.signInWithPassword({ email, password })
        }
    }

    async function signup(email, password, metaData) {
        if (isDemoMode) {
            return { data: null, error: { message: 'Signup is disabled in Demo Mode.' } }
        } else {
            return supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        first_name: metaData.firstName,
                        last_name: metaData.lastName,
                        role: metaData.role
                    }
                }
            })
        }
    }

    async function logout() {
        if (isDemoMode) {
            setUser(null)
            setRole(null)
            localStorage.removeItem('demo_user')
        } else {
            return supabase.auth.signOut()
        }
    }

    const value = {
        user,
        role,
        login,
        signup,
        logout,
        loading
    }

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    )
}
