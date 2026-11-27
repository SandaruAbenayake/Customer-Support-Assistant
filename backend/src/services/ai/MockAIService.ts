import type { AIGenerateParams, AIGenerateResult, AIService } from '../../types/ai';

const KEYWORD_RESPONSES: Array<{ keywords: string[]; response: string }> = [
  {
    keywords: ['password', 'reset', 'forgot'],
    response:
      'To reset your password, open the sign-in page and select “Forgot password.” Enter the email associated with your account, then follow the link we send you. For security, the reset link expires after 30 minutes. If you do not receive an email, check your spam folder or contact support so we can verify your account.',
  },
  {
    keywords: ['refund', 'money back', 'cancel order'],
    response:
      'Refunds are typically processed within 5–7 business days after a return is approved. Please share your order number and the reason for the refund request, and I will outline the next steps. If the item has already shipped, you may need to initiate a return before the refund is issued.',
  },
  {
    keywords: ['shipping', 'delivery', 'track'],
    response:
      'You can track your shipment from the Orders page using your order number. Standard shipping usually takes 3–5 business days, while express options arrive in 1–2 business days. If tracking has not updated for more than 48 hours, reply with your order number and I will help investigate.',
  },
  {
    keywords: ['account', 'login', 'sign in', 'locked'],
    response:
      'If you cannot sign in, first confirm you are using the correct email and that Caps Lock is off. After several failed attempts, accounts may temporarily lock for security. Wait 15 minutes and try again, or use “Forgot password” to regain access. I can also walk you through unlocking steps if you share what error you see.',
  },
  {
    keywords: ['billing', 'invoice', 'charge', 'payment'],
    response:
      'For billing questions, check Settings → Billing for recent invoices and payment methods. Charges usually appear under the name of our company on your statement. If you notice an unexpected charge, share the invoice date and amount and I will help you review it.',
  },
  {
    keywords: ['hello', 'hi', 'hey', 'help'],
    response:
      'Hello! I am your customer support assistant. I can help with account access, billing, shipping, refunds, and product questions. How can I assist you today?',
  },
];

const DEFAULT_RESPONSE =
  'Thank you for reaching out. I understand your question and I am happy to help. Could you share a bit more detail—such as your order number, account email, or the exact error message you are seeing—so I can provide a more precise answer? In the meantime, you can also browse our Help Center for common troubleshooting steps.';

function buildMockReply(message: string): string {
  const normalized = message.toLowerCase();

  for (const entry of KEYWORD_RESPONSES) {
    if (entry.keywords.some((keyword) => normalized.includes(keyword))) {
      return entry.response;
    }
  }

  return DEFAULT_RESPONSE;
}

/**
 * Local mock AI provider. Replace with BedrockAIService in a later phase
 * without changing controllers or the frontend contract.
 */
export class MockAIService implements AIService {
  async generateResponse(params: AIGenerateParams): Promise<AIGenerateResult> {
    // Simulate network / model latency for a realistic chat UX
    await new Promise((resolve) => setTimeout(resolve, 600 + Math.random() * 400));

    return {
      content: buildMockReply(params.message),
    };
  }
}
