import type { ReactNode } from 'react';
import type { CardTone } from '../../constants/homeContent';

interface StepCardProps {
  stepNumber: number;
  title: string;
  tabTone: CardTone;
  headerAction?: ReactNode;
  children: ReactNode;
}

export default function StepCard({
  stepNumber,
  title,
  tabTone,
  headerAction,
  children,
}: StepCardProps) {
  const headingId = `step-${stepNumber}-heading`;

  return (
    <section className="notecard step-card" aria-labelledby={headingId}>
      <div className={`notecard__tab tone-${tabTone}`}>
        <h2 id={headingId} className="step-card__heading">
          <span className="step-card__number">{stepNumber}</span>
          {title}
        </h2>
        {headerAction}
      </div>
      <div className="notecard__body">{children}</div>
    </section>
  );
}
