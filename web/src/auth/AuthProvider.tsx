import { createContext, useContext, useEffect, useState } from 'react'
import keycloak from './keycloak'
import { getMe } from '../api/user'

export interface User {
    id: string
    keycloak_id: string
    status: 'active' | 'banned' | 'suspended'
    created_at: string
    updated_at: string
    last_login_at: string | null
    user_id: string
    display_name: string
    avatar_url: string | null
    bio: string | null
}

interface AuthContextType {
    user: User | null
    loading: boolean
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!keycloak.authenticated) {
            setLoading(false)
            return
        }

        getMe()
            .then(data => setUser(data.user))
            .catch(error => console.error(error))
            .finally(() => setLoading(false))
    }, [])

    return (
        <AuthContext.Provider value={{ user, loading }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    return useContext(AuthContext)
}