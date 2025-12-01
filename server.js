const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Ganti ini dengan Server Key Sandbox MIDTRANS kamu
const MIDTRANS_SERVER_KEY = "SB-Mid-server-XXXXXX";

function getAuthHeader() {
  const token = Buffer.from(MIDTRANS_SERVER_KEY + ":").toString("base64");
  return "Basic " + token;
}

// BUAT TRANSAKSI (dipanggil Flutter)
app.post("/midtrans/create-transaction", async (req, res) => {
  try {
    const { amount, orderId, customerName, customerEmail } = req.body;

    const body = {
      transaction_details: {
        order_id: orderId || "order_" + Date.now(),
        gross_amount: amount,
      },
      customer_details: {
        first_name: customerName || "User",
        email: customerEmail || "",
      },
    };

    const response = await axios.post(
      "https://app.sandbox.midtrans.com/snap/v1/transactions",
      body,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: getAuthHeader(),
        },
      }
    );

    return res.json({
      success: true,
      token: response.data.token,
      redirect_url: response.data.redirect_url,
      order_id: body.transaction_details.order_id,
    });
  } catch (err) {
    console.error(
      "MIDTRANS ERROR:",
      (err.response && err.response.data) || err.message
    );
    return res.status(500).json({ success: false });
  }
});

// NOTIFICATION dari MIDTRANS
app.post("/midtrans/notification", (req, res) => {
  console.log("NOTIF:", req.body);

  // nanti tambah update Firestore di sini
  res.status(200).send("OK");
});

// Jalankan server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Greenergy backend running at port", PORT);
});
