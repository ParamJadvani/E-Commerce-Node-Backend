import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectToDatabase } from "./config/DB.js";
import mainRouter from "./routes/index.js";

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());
// app.use(
//   cors({
//     origin: function (origin, callback) {
//       const allowedOrigin = process.env.FRONTEND_BASE_URL;
//       if (!origin) {
//         return callback(new Error("Not allowed by CORS"));
//       }
//       if (origin === allowedOrigin) {
//         callback(null, true);
//       } else {
//         callback(new Error("Not allowed by CORS"));
//       }
//     },
//     methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
//     credentials: true,
//   })
// );

app.use("/api/v1", mainRouter);

app.listen(PORT, async () => {
  await connectToDatabase();
  console.log(`Server running on port ${PORT}`);
});
