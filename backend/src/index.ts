import express from "express";
import { authenticate, AuthenticatedRequest } from "./auth/authenticate";

const app = express();

const PORT = Number(process.env.PORT ?? 2111);

app.get("/api/health", (req, res) => {
    res.send("Healthy healthy!")
})


app.get("/api/profile", authenticate, async (req: AuthenticatedRequest, res) => {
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

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Backend listening on port ${PORT}`);
});