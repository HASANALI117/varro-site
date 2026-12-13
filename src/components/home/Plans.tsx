import BillingSwitch from './BillingSwitch';

export default function Plans() {
  return (
    <section id="plans" className="section">
      <h2 data-reveal>Free at home. Upgrade when you need more.</h2>
      <BillingSwitch />
    </section>
  );
}
