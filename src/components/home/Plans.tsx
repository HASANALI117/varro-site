import BillingSwitch from './BillingSwitch';

export default function Plans() {
  return (
    <section id="plans" className="section">
      <p className="eyebrow" data-reveal>
        Plans
      </p>
      <h2 data-reveal>Free at home. Upgrade when you need more.</h2>
      <BillingSwitch />
      <p className="fine">Prices in Bahraini dinars. Demo checkout: no real payment is taken.</p>
    </section>
  );
}
