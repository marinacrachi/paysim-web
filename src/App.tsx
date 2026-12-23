import { useState } from "react";
import type { Pacs002, Pacs008 } from "./api/types";
import { sendPayment, getPaymentStatus } from "./api/payments";

const ALICE = { name: "Alice", account: "111-222", agent: "BANKCA01" };

const buildPayment = (
  creditor: Pacs008["creditor"],
  amount: string,
): Pacs008 => {
  const id = crypto.randomUUID().replaceAll("-", "").slice(0, 16);

  return {
    msg_id: `WEB-${id}`,
    end_to_end_id: `E2E-${id}`,
    creation_datetime: new Date().toISOString(),
    amount,
    currency: "CAD",
    debtor: ALICE,
    creditor,
  };
};

function App() {
  const [lastResponse, setLastResponse] = useState<Pacs002 | null>();
  const [lastPayment, setLastPayment] = useState("");

  const send = async (creditor: Pacs008["creditor"], amount: string) => {
    const payment = buildPayment(creditor, amount);
    setLastPayment(payment.msg_id); // guarda a referência pro Check status
    const response = await sendPayment(payment); // envia (função do payments.ts)
    setLastResponse(response);
  };

  const checkStatus = async () => {
    const response = await getPaymentStatus(ALICE.agent, lastPayment);
    setLastResponse(response);
  };

  return (
    <div>
      <h1>Mock test</h1>
      <button
        onClick={() =>
          send({ name: "Bob", account: "333-444", agent: "BANKCA02" }, "250.00")
        }
      >
        Bob $250
      </button>
      <br />
      <button
        onClick={() =>
          send(
            { name: "Dave", account: "777-888", agent: "BANKCA03" },
            "250.00",
          )
        }
      >
        Dave $250
      </button>
      <br />
      <button
        onClick={() =>
          send(
            { name: "Bob", account: "333-444", agent: "BANKCA02" },
            "10000.01",
          )
        }
      >
        Bob $10,000.01
      </button>
      <br />
      <button onClick={checkStatus}>Check status</button>
      <br />
      <pre>{JSON.stringify(lastResponse, null, 2)}</pre>
    </div>
  );
}

export default App;
