import { Link } from 'react-router-dom';
import { FREQUENTLY_ASKED_QUESTIONS } from '../../constants/calculator';

export default function CalculatorFaq() {
  return (
    <section className="calculator-faq" aria-labelledby="faq-heading">
      <h2 id="faq-heading" className="calculator-faq__heading">
        Good to know
      </h2>
      <div className="calculator-faq__list">
        {FREQUENTLY_ASKED_QUESTIONS.map((faqEntry, entryIndex) => (
          <details key={faqEntry.question} className="calculator-faq__item" open={entryIndex === 0}>
            <summary>{faqEntry.question}</summary>
            <p>{faqEntry.answer}</p>
            {faqEntry.link && (
              <p>
                <Link to={faqEntry.link.to}>{faqEntry.link.label} →</Link>
              </p>
            )}
          </details>
        ))}
      </div>
    </section>
  );
}
