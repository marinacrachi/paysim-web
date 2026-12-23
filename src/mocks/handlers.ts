import { http, HttpResponse } from "msw";
import type { Pacs002, Pacs008, ReasonCode } from "../api/types";

const API_URL = "http://localhost:8000";

const sent = new Map<string, { payment: Pacs008; sentAt: number }>();

function report(
  payment: Pacs008,
  status: Pacs002["status"],
  reason: ReasonCode | null = null,
): Pacs002 {
  // devolva um Pacs002: um msg_id novo, a data de agora,
  // e os ids do pagamento original em original_msg_id e original_end_to_end_id
  const result = {
    msg_id: `NET-${crypto.randomUUID().slice(0, 31)}`,
    creation_datetime: new Date().toISOString(),
    original_msg_id: payment.msg_id,
    original_end_to_end_id: payment.end_to_end_id,
    status: status,
    reason,
  };
  return result;
}

export const handlers = [
  http.post<never, Pacs008>(`${API_URL}/payments`, async ({ request }) => {
    const payment = await request.json();

    if (payment.creditor.account === "777-888") {
      return HttpResponse.json(report(payment, "RJCT", "AC01"), {
        status: 422,
      });
    }

    if (Number(payment.amount) > 10000) {
      return HttpResponse.json(report(payment, "RJCT", "AM02"), {
        status: 422,
      });
    }

    sent.set(payment.msg_id, { payment, sentAt: Date.now() });

    return HttpResponse.json(report(payment, "ACSP"), { status: 202 });
  }),
  http.get(`${API_URL}/payments/:agent/:msgId`, ({ params }) => {
    const found = sent.get(String(params.msgId));

    if (found === undefined) {
      return new HttpResponse(null, { status: 404 });
    }

    const elapsed = Date.now() - found.sentAt;
    const status = elapsed >= 2000 ? "ACSC" : "ACSP";

    return HttpResponse.json(report(found.payment, status));
  }),
];
