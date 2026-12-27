import { transaction, pool } from '../config/database'


export async function findUserByKeycloakId(keycloakId: string) {
    const result = await pool.query(
        'SELECT * FROM users JOIN user_profiles ON users.id = user_profiles.user_id WHERE keycloak_id = $1',
        [keycloakId]
    )

    return result.rows[0] ?? null
}

export async function createUserWithProfile(
    keycloakId: string,
    displayName: string
) {
    return transaction(async (client) => {
        let user = await client.query(
            `INSERT INTO users (keycloak_id)
             VALUES ($1)
             ON CONFLICT (keycloak_id) DO NOTHING
             RETURNING id`,
            [keycloakId]
        )

        if (user.rowCount === 0) {
            user = await client.query(
                `SELECT id FROM users WHERE keycloak_id = $1`,
                [keycloakId]
            )
        }

        const userId = user.rows[0].id

        let profile = await client.query(
            `INSERT INTO user_profiles (user_id, display_name)
             VALUES ($1, $2)
             ON CONFLICT (user_id) DO NOTHING
             RETURNING *`,
            [userId, displayName]
        )

        if (profile.rowCount === 0) {
            profile = await client.query(
                `SELECT * FROM user_profiles WHERE user_id = $1`,
                [userId]
            )
        }

        return {
            id: userId,
            profile: profile.rows[0]
        }
    })
}