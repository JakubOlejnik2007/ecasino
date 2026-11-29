import express from "express";

const app = express();

const PORT = Number(process.env.PORT ?? 2111);

app.get("/health", (req, res) => {
    res.send("Healthy!")
})

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Backend listening on port ${PORT}`);
});