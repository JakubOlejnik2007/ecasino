import express from "express";
import { authenticate } from "./auth/authenticate";
import { pool, checkDatabaseConnection } from './config/database'
import { createUserWithProfile, findUserByKeycloakId } from "./repositories/user.repository";

const app = express();

const PORT = Number(process.env.PORT ?? 2111);

app.get("/api/health", (req, res) => {
    res.send("Healthy healthy!")
})


app.get("/api/profile", authenticate, async (req, res) => {
    // const user = await db.user.findUnique({
    //     where: {
    //         keycloakSub: req.user!.sub
    //     }
    // });

    // if (!user) {
    //     res.status(404).json({ error: "User not found" });
    //     return;
    // }

    return res.json({ user: { ...req.user } });
});

app.get("/api/me", authenticate, async (req, res) => {
    const identity = req.user!;

    let user = await findUserByKeycloakId(identity.sub);

    if (!user) {
        user = await createUserWithProfile(
            identity.sub,
            identity.username
        );
    }

    return res.json({
        user
    });
});




async function start() {
    await checkDatabaseConnection()

    const server = app.listen(PORT, "0.0.0.0", () => {
        console.log('API listening on port 3000')
    })

    const shutdown = async () => {
        server.close(async () => {
            await pool.end()
            process.exit(0)
        })
    }

    process.on('SIGTERM', shutdown)
    process.on('SIGINT', shutdown)
}

start().catch((error) => {
    console.error(error)
    process.exit(1)
})
