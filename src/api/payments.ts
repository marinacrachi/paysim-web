import type { Pacs002, Pacs008 } from "./types";

const API_URL = "http://localhost:8000";

export const sendPayment = async (payment: Pacs008): Promise<Pacs002> => {
  const response = await fetch(`${API_URL}/payments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payment),
  });
  return response.json();
};

export const getPaymentStatus = async (
  agent: string,
  msgId: string,
): Promise<Pacs002 | null> => {
  const response = await fetch(`${API_URL}/payments/${agent}/${msgId}`);

  if (response.status === 404) {
    return null;
  }

  return response.json();
};
