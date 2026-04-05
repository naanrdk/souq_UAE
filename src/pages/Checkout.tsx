import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/useAuth';
import { PricingPlan, Listing } from '../types';
import { formatPrice } from '../lib/utils';
import { CreditCard, ShieldCheck, Loader2, ChevronRight, Check } from 'lucide-react';
import axios from 'axios';

export default function Checkout() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [plan, setPlan] = useState<PricingPlan | null>(null);
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [gateway, setGateway] = useState<'stripe' | 'telr'>('stripe');

  const planId = searchParams.get('plan');
  const listingId = searchParams.get('listing');

  useEffect(() => {
    const fetchData = async () => {
      if (!planId || !listingId) return;
      try {
        const [planSnap, listingSnap] = await Promise.all([
          getDoc(doc(db, 'pricing_plans', planId)),
          getDoc(doc(db, 'listings', listingId))
        ]);

        if (planSnap.exists()) setPlan({ id: planSnap.id, ...planSnap.data() } as PricingPlan);
        if (listingSnap.exists()) setListing({ id: listingSnap.id, ...listingSnap.data() } as Listing);
      } catch (error) {
        console.error("Error fetching checkout data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [planId, listingId]);

  const handlePayment = async () => {
    if (!user || !plan || !listing) return;
    setProcessing(true);

    try {
      // Create payment record in Firestore
      const paymentRef = await addDoc(collection(db, 'payments'), {
        userId: user.uid,
        listingId: listing.id,
        planId: plan.id,
        amount: plan.price,
        vat: plan.price * 0.05,
        total: plan.price * 1.05,
        currency: 'AED',
        gateway,
        status: 'pending',
        createdAt: serverTimestamp()
      });

      // Call backend to create checkout session
      const response = await axios.post('/api/payments/create-checkout-session', {
        planId: plan.id,
        listingId: listing.id,
        userId: user.uid,
        paymentId: paymentRef.id,
        gateway,
        amount: plan.price * 1.05,
        successUrl: `${window.location.origin}/profile?payment=success`,
        cancelUrl: `${window.location.origin}/checkout?plan=${plan.id}&listing=${listing.id}&payment=cancel`
      });

      if (response.data.url) {
        window.location.href = response.data.url;
      }
    } catch (error) {
      console.error("Payment error:", error);
      alert("Failed to initiate payment. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <div className="container py-20 text-center">Loading checkout...</div>;
  if (!plan || !listing) return <div className="container py-20 text-center text-red-500">Invalid checkout session</div>;

  const vat = plan.price * 0.05;
  const total = plan.price + vat;

  return (
    <div className="container py-12 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Payment Methods */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border p-8 shadow-sm">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <CreditCard className="w-6 h-6 text-primary" />
              Select Payment Method
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button 
                onClick={() => setGateway('stripe')}
                className={`p-6 rounded-2xl border-2 text-left transition-all ${gateway === 'stripe' ? 'border-primary bg-primary/5' : 'border-gray-100 hover:border-gray-200'}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg" alt="Stripe" className="h-6" />
                  {gateway === 'stripe' && <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center"><Check className="w-4 h-4 text-white" /></div>}
                </div>
                <p className="text-sm text-gray-500">Pay securely with your credit or debit card via Stripe.</p>
              </button>

              <button 
                onClick={() => setGateway('telr')}
                className={`p-6 rounded-2xl border-2 text-left transition-all ${gateway === 'telr' ? 'border-primary bg-primary/5' : 'border-gray-100 hover:border-gray-200'}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <span className="text-xl font-black text-red-600">Telr</span>
                  {gateway === 'telr' && <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center"><Check className="w-4 h-4 text-white" /></div>}
                </div>
                <p className="text-sm text-gray-500">Local UAE payment gateway. Supports major cards and local methods.</p>
              </button>
            </div>
          </div>

          <div className="bg-blue-50 rounded-2xl p-6 flex items-start gap-4">
            <ShieldCheck className="w-6 h-6 text-blue-600 shrink-0" />
            <div>
              <h3 className="font-bold text-blue-900 text-sm">Secure Payment</h3>
              <p className="text-blue-700 text-xs mt-1">Your payment information is processed securely. We do not store your card details on our servers.</p>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border p-8 shadow-sm sticky top-24">
            <h2 className="text-xl font-bold mb-6">Order Summary</h2>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Promotion Plan</span>
                <span className="font-bold">{plan.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Listing</span>
                <span className="font-bold truncate max-w-[150px]">{listing.title}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Duration</span>
                <span className="font-bold">{plan.durationDays} Days</span>
              </div>
            </div>

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Base Price</span>
                <span className="font-medium">{formatPrice(plan.price)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">VAT (5%)</span>
                <span className="font-medium">{formatPrice(vat)}</span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-primary pt-2 border-t mt-2">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <button 
              onClick={handlePayment}
              disabled={processing}
              className="w-full bg-primary text-white py-4 rounded-2xl font-bold mt-8 flex items-center justify-center gap-2 hover:bg-primary/90 transition-all shadow-lg disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  Pay {formatPrice(total)}
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
