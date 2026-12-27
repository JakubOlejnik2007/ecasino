import { Pool, PoolClient } from 'pg'

export const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: Number(process.env.DB_POOL_MAX ?? 10),
    idleTimeoutMillis: Number(process.env.DB_IDLE_TIMEOUT ?? 30000),
    connectionTimeoutMillis: Number(process.env.DB_CONNECTION_TIMEOUT ?? 5000),
    keepAlive: true
})

pool.on('error', (error) => {
    console.error('Unexpected PostgreSQL pool error:', error)
})

export async function checkDatabaseConnection() {
    await pool.query('SELECT 1')
}

export async function transaction<T>(
    callback: (client: PoolClient) => Promise<T>
): Promise<T> {
    const client = await pool.connect()

    try {
        await client.query('BEGIN')

        const result = await callback(client)

        await client.query('COMMIT')

        return result
    } catch (error) {
        await client.query('ROLLBACK')
        throw error
    } finally {
        client.release()
    }
}