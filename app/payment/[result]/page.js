import Link from 'next/link';

// This page only displays a message. The server has already decided what really happened.
const MESSAGES = {
  paid: ['Payment successful', 'Your enrollment is waiting for the instructor’s approval.'],
  refund_due: ['Seat not available', 'We received your payment but could not give you a seat. It is marked for refund.'],
  failed: ['Payment failed', 'You can try again from your enrollments.'],
  cancelled: ['Payment cancelled', 'No money was taken. You can try again any time.'],
  invalid: ['Payment not verified', 'We could not verify this payment. Check your payment history.'],
};

export default async function PaymentResult({ params }) {
  const { result } = await params;
  const [title, text] = MESSAGES[result] ?? MESSAGES.invalid;
  return (
    <div className="card narrow">
      <h1>{title}</h1>
      <p>{text}</p>
      <Link href="/dashboard/enrollments">Go to my enrollments →</Link>
    </div>
  );
}
