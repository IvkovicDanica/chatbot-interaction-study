const faqs = [
  {
    question: "How do I compare products?",
    answer:
      "Click 'Add to Compare' on any product page, then visit the Compare page from the navigation bar to see a side-by-side comparison.",
  },
  {
    question: "What is TechMart's return policy?",
    answer:
      "All products come with a 30-day return policy. Items must be in their original packaging and condition.",
  },
  {
    question: "How do I choose the right laptop for remote work?",
    answer:
      "Consider battery life (10+ hours for all-day work), weight (under 1.5kg for portability), a good webcam for video calls, and at least 16GB RAM for multitasking.",
  },
  {
    question: "What makes a good smartphone camera?",
    answer:
      "Look for high megapixel count, optical image stabilization (OIS), night mode capabilities, and a large sensor size. Multiple lenses (ultra-wide, telephoto) add versatility.",
  },
  {
    question: "What should I look for in commuting headphones?",
    answer:
      "Active noise cancellation (ANC) is key for blocking transit noise. Also consider comfort for extended wear, battery life (20+ hours), and a compact/foldable design.",
  },
  {
    question: "Do you offer price matching?",
    answer:
      "Yes, we match prices from authorized retailers. Contact our support team with a link to the lower price.",
  },
  {
    question: "How do product ratings work?",
    answer:
      "Ratings are based on verified customer reviews on a 1-5 star scale. We show the average rating and total review count for each product.",
  },
  {
    question: "Can I use the chatbot for help?",
    answer:
      "Yes! Click the chat icon in the bottom-right corner to ask questions about products, get recommendations, or compare options.",
  },
];

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-3xl font-bold">Help & FAQ</h1>
      <p className="mb-8 text-gray-600">
        Find answers to common questions about shopping at TechMart.
      </p>

      <div className="space-y-4">
        {faqs.map((faq, i) => (
          <div
            key={i}
            className="rounded-lg border border-gray-200 bg-white p-5"
          >
            <h3 className="mb-2 font-semibold">{faq.question}</h3>
            <p className="text-sm text-gray-600">{faq.answer}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-lg bg-blue-50 p-6 text-center">
        <h3 className="mb-2 font-semibold">Still need help?</h3>
        <p className="text-sm text-gray-600">
          Use the chat assistant in the bottom-right corner for personalized
          help.
        </p>
      </div>
    </div>
  );
}
