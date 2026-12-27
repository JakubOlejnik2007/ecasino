import { useAuth } from '../auth/AuthProvider'
import keycloak from '../auth/keycloak'

export default function Dashboard() {
    const { user } = useAuth();

    return (
        <main>
            <h1>Dashboard</h1>
            {(new Date(user?.created_at!).toLocaleString("Pl-pl"))}
            <p>Witaj, {user?.display_name}!</p>

            <p>To jest chroniona część aplikacji.</p>

            <button onClick={() => keycloak.logout({
                redirectUri: window.location.origin
            })}>
                Wyloguj
            </button>

            <button onClick={() => {
                fetch("http://localhost:2222/api/profile", {
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                })
            }}>
                test
            </button>
        </main>
    )
}