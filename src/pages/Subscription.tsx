import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import Title from '../components/Title';
import { GhostButton } from '../components/Buttons';
import { plansData } from '../assets/dummy-data';
import { PricingTable, useSession } from '@clerk/react';
import { dark } from '@clerk/themes';
import { useUserCredits } from '../components/UserCreditsContext';
import { useSearchParams } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || '/api';

const Subscription = () => {
  const { session } = useSession();
  const { refresh: refreshCredits } = useUserCredits();
  const [msg, setMsg] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const containerRef = useRef<HTMLDivElement>(null);

  // Detect which plan button the user clicked inside the PricingTable
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const btn = target.closest('button');
      if (!btn) return;
      const card = btn.closest('[class*="pricingTableCard"]');
      if (!card) return;
      const titleEl = card.querySelector('[class*="pricingTableCardTitle"]');
      const name = titleEl?.textContent?.trim().toLowerCase() || '';
      if (name === 'pro' || name === 'ultra') {
        sessionStorage.setItem('pendingPlan', name);
      }
    };
    el.addEventListener('click', handler, true);
    return () => el.removeEventListener('click', handler, true);
  }, []);

  // Handle redirect after successful subscription
  useEffect(() => {
    const plan = sessionStorage.getItem('pendingPlan');
    const subscribed = searchParams.get('subscribed');
    if (!plan || !subscribed || !session) return;
    sessionStorage.removeItem('pendingPlan');
    (async () => {
      try {
        const token = await session.getToken();
        const res = await fetch(`${API}/me/claim-plan`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ plan }),
        });
        if (res.ok) {
          setMsg(`🎉 ${plan === 'ultra' ? 'Ultra' : 'Pro'} plan activated! ${plan === 'ultra' ? '300' : '100'} credits added.`);
          refreshCredits();
        } else {
          setMsg('Failed to activate plan. Refresh the page manually.');
        }
      } catch {
        setMsg('Network error. Please refresh and try again.');
      }
    })();
  }, [searchParams, session]);

  return (
    <div className="pt-32 pb-20">
      <div className="max-w-6xl mx-auto px-4">
        {msg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-xl bg-teal-500/10 border border-teal-500/30 text-teal-300 text-sm text-center"
          >
            {msg}
          </motion.div>
        )}
        <motion.div
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 250, damping: 70, mass: 1 }}
        >
          <Title
            title="Subscription"
            heading="Choose the plan that fits your needs"
            description="Start creating AI-powered product videos today. No hidden fees, cancel anytime."
          />
        </motion.div>

        <motion.div
          ref={containerRef}
          initial={{ y: 150, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 250, damping: 70, mass: 1, delay: 0.1 }}
          className="mt-12"
        >
          <PricingTable
            newSubscriptionRedirectUrl="/subscription?subscribed=true"
            appearance={{
              baseTheme: dark,
              variables: {
                colorPrimary: '#14b8a6',
                colorPrimaryForeground: '#ffffff',
                colorForeground: '#ffffff',
                colorMutedForeground: '#9ca3af',
                colorBackground: '#0b1a2e',
                colorMuted: '#0f2942',
                colorBorder: 'rgba(255,255,255,0.08)',
                borderRadius: '0.75rem',
                fontFamily: "'Outfit', sans-serif",
              },
              elements: {
                pricingTableCard: 'backdrop-blur border border-white/8',
                pricingTableCardHeader: 'px-6 pb-0',
                pricingTableCardTitle: 'text-lg font-semibold',
                pricingTableCardFee: 'text-3xl font-extrabold tracking-tight',
                pricingTableCardFeePeriod: 'text-sm text-gray-400',
                pricingTableCardDescription: 'text-sm text-gray-300',
                pricingTableCardBody: 'px-6',
                pricingTableCardFeaturesList: 'space-y-2',
                pricingTableCardFeaturesListItemTitle: 'text-sm text-gray-300',
                pricingTableCardStatus: 'text-xs font-medium rounded-md',
                pricingTableCardFooter: 'px-6 pb-6',
                pricingTableCardFooterButton: 'w-full rounded-full font-semibold text-sm',
                pricingTableMatrixTable: 'rounded-xl border border-white/6 overflow-hidden',
                pricingTableMatrixRow: 'border-b border-white/6',
              },
            }}
          />
        </motion.div>

        <motion.div
          initial={{ y: 60, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 250, damping: 70, mass: 1 }}
          className="mt-20 max-w-4xl mx-auto"
        >
          <h3 className="text-xl font-semibold text-center mb-8">Compare plans</h3>
          <div className="rounded-xl border border-white/6 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-white/5 border-b border-white/6">
                  <th className="text-left p-4 font-medium">Feature</th>
                  {plansData.map((p) => (
                    <th key={p.id} className="p-4 font-medium text-center">{p.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ['AI Video Generation', true, true, true],
                  ['Community Support', true, true, true],
                  ['HD Exports', false, true, true],
                  ['Priority Support', false, true, true],
                  ['Custom AI Agents', false, false, true],
                  ['Unlimited Videos', false, false, true],
                  ['API Access', false, false, true],
                ].map(([feature, ...vals], i) => (
                  <tr key={i} className="border-b border-white/6 last:border-0">
                    <td className="p-4 text-gray-300">{feature as string}</td>
                    {vals.map((v, j) => (
                      <td key={j} className="p-4 text-center">
                        {v ? (
                          <Check className="w-4 h-4 text-teal-400 mx-auto" />
                        ) : (
                          <span className="text-gray-600">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        <motion.div
          initial={{ y: 60, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 250, damping: 70, mass: 1, delay: 0.2 }}
          className="mt-20 text-center"
        >
          <h3 className="text-xl font-semibold mb-4">Need a custom plan?</h3>
          <p className="text-sm text-gray-400 mb-6 max-w-md mx-auto">
            We offer enterprise-grade solutions for large teams with custom requirements.
          </p>
          <GhostButton className="px-8 py-3">Contact sales</GhostButton>
        </motion.div>
      </div>
    </div>
  );
};

export default Subscription;
