import fs from "fs";
import path from "path";

// Utility chunk function
function chunkArray(array, size) {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

async function sendBatches() {
  try {
    const filePath = path.resolve("./dummy_products.json");
    const rawData = fs.readFileSync(filePath, "utf-8");
    const products = JSON.parse(rawData);

    const batches = chunkArray(products, 10);

    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      console.log(
        `Sending batch ${i + 1}/${batches.length} with ${batch.length} products`
      );

      const response = await fetch("http://localhost:4040/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(batch),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to send batch ${i + 1}: ${error}`);
      }

      const data = await response.json();
      console.log(`Batch ${i + 1} response:`, data.message);
    }

    console.log("✅ All batches sent successfully.");
  } catch (error) {
    console.error("Error sending products:", error);
  }
}

sendBatches();

// import { Product } from "./models/index.js";
// // Utility chunk function
// function chunkArray(array, size) {
//   const chunks = [];
//   for (let i = 0; i < array.length; i += size) {
//     chunks.push(array.slice(i, i + size));
//   }
//   return chunks;
// }

// app.post("/products", async (req, res) => {
//   try {
//     const products = req.body;

//     if (!Array.isArray(products) || products.length === 0) {
//       return res
//         .status(400)
//         .json({ error: "No products provided or invalid format" });
//     }

//     // Insert as a batch using insertMany (size limit handled by client)
//     await Product.insertMany(products);

//     res.status(201).json({
//       message: `Inserted ${products.length} products successfully.`,
//     });
//   } catch (error) {
//     console.error("Error inserting products:", error);
//     res.status(500).json({ error: "Failed to insert products" });
//   }
// });
