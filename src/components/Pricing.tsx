import { motion } from 'framer-motion';
import Title from './Title';
import { PricingTable } from '@clerk/react';
import { dark } from '@clerk/themes';

export default function Pricing() {
    return (
        <section id="pricing" className="py-20 bg-white/3 border-t border-white/6">
            <div className="max-w-6xl mx-auto px-4">
                <motion.div
                    initial={{ y: 60, opacity: 0 }}
                    whileInView={{ y: 0, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 250, damping: 70, mass: 1 }}
                >
                    <Title
                        title="Pricing"
                        heading="Simple, transparent pricing for AI-powered video creation—"
                        description="built for startups, scaling teams, and enterprise brands."
                    />
                </motion.div>

                <motion.div
                    initial={{ y: 150, opacity: 0 }}
                    whileInView={{ y: 0, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 250, damping: 70, mass: 1, delay: 0.1 }}
                    className="mt-12"
                >
                    <PricingTable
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
            </div>
        </section>
    );
};
