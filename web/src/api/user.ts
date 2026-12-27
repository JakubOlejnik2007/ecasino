import keycloak from '../auth/keycloak'

export async function getMe() {
    await keycloak.updateToken(30)

    const response = await fetch('/api/me', {
        headers: {
            Authorization: `Bearer ${keycloak.token}`
        }
    })

    if (!response.ok) {
        throw new Error('Failed to fetch user')
    }

    return response.json()
}