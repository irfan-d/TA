import express from "express";
import cors from "cors";
import router from "./route.js";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use("/api/students", router);

app.listen(PORT, () => {
  console.log(`Node Express API listening on port ${PORT}`);
});
