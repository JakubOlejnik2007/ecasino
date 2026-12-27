import { useEffect } from 'react'
import { useAuth } from '../auth/AuthProvider'
import keycloak from '../auth/keycloak'

interface Props {
    children: React.ReactNode
}

export default function RequireAuth({ children }: Props) {
    const { user, loading } = useAuth()

    useEffect(() => {
        if (!loading && !user) {
            void keycloak.login({
                redirectUri: window.location.href
            })
        }
    }, [loading, user])

    if (loading || !user) {
        return <p>Przekierowywanie do logowania...</p>
    }

    return children
}