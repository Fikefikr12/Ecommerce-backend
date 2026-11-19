const axios = require("axios");

const chapaClient = axios.create({
  baseURL: process.env.CHAPA_BASE_URL,
  headers: {
    Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY}`,
    "Content-Type": "application/json",
  },
});

const initializeTransaction = async (payload) => {
  const { data } = await chapaClient.post("/transaction/initialize", payload);
  return data;
};

const verifyTransaction = async (txRef) => {
  const { data } = await chapaClient.get(`/transaction/verify/${txRef}`);
  return data;
};

module.exports = { initializeTransaction, verifyTransaction };
