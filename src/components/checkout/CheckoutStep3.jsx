'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { CardElement, Elements, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { axiosInstance } from '@/utils/axiosInstance';
import bkashImage from '../../../public/assets/bkash-logo.png';
import nagadImage from '../../../public/assets/nogod-logo.png';

const stripePublicKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '';
const stripePromise = stripePublicKey ? loadStripe(stripePublicKey) : null;

const PAYMENT_METHODS = [
  {
    id: 'cod',
    label: 'Cash on Delivery',
    description: 'Pay when you receive your order',
    enabled: true,
    icon: '💵',
  },
  {
    id: 'stripe',
    label: 'Stripe (Card)',
    description: 'Pay securely with Visa, Mastercard, and more',
    enabled: true,
    icon: '💳',
  },
  // {
  //   id: 'bkash',
  //   label: 'bKash',
  //   description: 'Mobile payment service',
  //   enabled: false,
  //   icon: <Image src={bkashImage} alt="bKash Logo" width={48} height={34} />,
  // },
  // {
  //   id: 'nagad',
  //   label: 'Nagad',
  //   description: 'Digital payment service',
  //   enabled: false,
  //   icon: <Image src={nagadImage} alt="Nagad Logo" width={48} height={34} />,
  // },
  // {
  //   id: 'visa',
  //   label: 'Visa/Mastercard',
  //   description: 'Credit or debit card',
  //   enabled: false,
  //   icon: '💳',
  // },
];

function StripeCardForm({ onReady }) {
  const stripe = useStripe();
  const elements = useElements();

  const handleConfirm = async (clientSecret) => {
    if (!stripe || !elements) {
      throw new Error('Stripe is not loaded yet. Please wait a moment and try again.');
    }

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      throw new Error('Card input is not ready. Please try again.');
    }

    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: cardElement,
      },
    });

    if (error) {
      throw new Error(error.message || 'Card payment failed.');
    }

    if (!paymentIntent || paymentIntent.status !== 'succeeded') {
      throw new Error('Payment could not be completed.');
    }

    return paymentIntent.id;
  };

  useEffect(() => {
    if (stripe && elements) {
      onReady(() => handleConfirm);
    }
  }, [stripe, elements, onReady]);

  return (
    <div className="mt-5 p-4 rounded-md" style={{ border: '1px solid var(--neutral-gray400)' }}>
      <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--primary-main)' }}>
        Card Details
      </label>
      <div className="p-3 rounded-md" style={{ border: '1px solid var(--neutral-gray400)' }}>
        <CardElement
          options={{
            style: {
              base: {
                fontSize: '16px',
                color: '#1f2937',
                '::placeholder': {
                  color: '#9ca3af',
                },
              },
            },
          }}
        />
      </div>
      <p className="text-xs mt-2" style={{ color: 'var(--neutral-gray700)' }}>
        Your card details are encrypted and processed securely by Stripe.
      </p>
    </div>
  );
}

export default function CheckoutStep3({
  cart,
  isAuthenticated,
  userDetails,
  billingAddress,
  shippingAddress,
  useBillingAsShipping,
  selectedPaymentMethod,
  onPaymentMethodChange,
  onPrevious,
  onSubmit,
  isSubmitting,
  loading,
}) {
  const [errors, setErrors] = useState({});
  const [stripeClientSecret, setStripeClientSecret] = useState('');
  const [isPreparingStripe, setIsPreparingStripe] = useState(false);
  const [isPayingStripe, setIsPayingStripe] = useState(false);
  const [stripeConfirmHandler, setStripeConfirmHandler] = useState(null);

  const totalAmount = Number(cart?.grand_total || cart?.total || cart?.subtotal || 0);

  const initStripeIntent = async () => {
    if (stripeClientSecret || isPreparingStripe) {
      return;
    }

    if (!stripePublicKey) {
      toast.error('Stripe is not configured. Missing NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY.');
      return;
    }

    try {
      setIsPreparingStripe(true);
      const amount = Math.round(totalAmount * 100);
      const payload = {
        amount,
        currency: 'cad',
      };

      if (!isAuthenticated) {
        payload.guest_email = userDetails?.email || '';
        payload.guest_phone = userDetails?.phone || '';

        payload.guest_billing_address = {
          label: billingAddress?.label,
          street: billingAddress?.address_line1,
          city: billingAddress?.city,
          state: billingAddress?.state,
          postal_code: billingAddress?.postal_code,
          country: billingAddress?.country,
          phone: billingAddress?.phone,
        };

        payload.guest_shipping_address = useBillingAsShipping
          ? payload.guest_billing_address
          : {
              label: shippingAddress?.label,
              street: shippingAddress?.address_line1,
              city: shippingAddress?.city,
              state: shippingAddress?.state,
              postal_code: shippingAddress?.postal_code,
              country: shippingAddress?.country,
              phone: shippingAddress?.phone,
            };
      }

      const response = await axiosInstance.post('/payments/stripe/create-payment-intent/', payload);

      const clientSecret =
        response?.data?.data?.client_secret || response?.data?.client_secret || '';

      if (!clientSecret) {
        throw new Error('Missing Stripe client secret from server response.');
      }

      setStripeClientSecret(clientSecret);
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Unable to initialize Stripe payment.';
      toast.error(message);
      onPaymentMethodChange('cod');
    } finally {
      setIsPreparingStripe(false);
    }
  };

  const handlePaymentMethodSelect = (methodId) => {
    const method = PAYMENT_METHODS.find((m) => m.id === methodId);
    if (method && method.enabled) {
      onPaymentMethodChange(methodId);
      setErrors({});
      if (methodId === 'stripe') {
        initStripeIntent();
      }
    } else if (method && !method.enabled) {
      toast.info(`${method.label} is not available yet`);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!selectedPaymentMethod) {
      newErrors.paymentMethod = 'Please select a payment method';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      toast.error('Please select a payment method');
      return;
    }

    if (selectedPaymentMethod === 'stripe') {
      if (!stripeClientSecret) {
        toast.error('Stripe payment is not ready yet. Please try again.');
        return;
      }

      if (!stripeConfirmHandler) {
        toast.error('Card form is not ready yet. Please try again.');
        return;
      }

      try {
        setIsPayingStripe(true);
        const paymentIntentId = await stripeConfirmHandler(stripeClientSecret);

        if (!paymentIntentId) {
          throw new Error('Could not verify Stripe payment.');
        }

        onSubmit({ stripePaymentIntentId: paymentIntentId });
      } catch (error) {
        toast.error(error.message || 'Stripe payment failed.');
      } finally {
        setIsPayingStripe(false);
      }
      return;
    }

    onSubmit({});
  };

  return (
    <div className="bg-white p-6 rounded-md" style={{ border: `1px solid var(--neutral-gray400)` }}>
      <h2 className="text-xl font-semibold mb-6" style={{ color: 'var(--primary-main)' }}>
        Step 3: Payment Method
      </h2>

      <div className="space-y-4">
        {PAYMENT_METHODS.map((method) => (
          <button
            key={method.id}
            onClick={() => handlePaymentMethodSelect(method.id)}
            disabled={!method.enabled}
            className="w-full p-4 border-2 rounded-md transition-all text-left"
            style={{
              borderColor: selectedPaymentMethod === method.id ? 'var(--accent-orange)' : 'var(--neutral-gray400)',
              backgroundColor: selectedPaymentMethod === method.id ? 'var(--neutral-gray300)' : method.enabled ? 'var(--neutral-white)' : 'var(--neutral-gray300)',
              opacity: method.enabled ? 1 : 0.5,
              cursor: method.enabled ? 'pointer' : 'not-allowed',
            }}
          >
            <div className="flex items-center">
              <div className="text-3xl mr-4">{method.icon}</div>
              <div className="flex-1">
                <h3 className="font-semibold" style={{ color: 'var(--primary-main)' }}>
                  {method.label}
                </h3>
                <p className="text-sm" style={{ color: 'var(--neutral-gray700)' }}>
                  {method.description}
                </p>
                {!method.enabled && (
                  <p className="text-xs" style={{ color: 'var(--neutral-gray600)' }}>Coming Soon</p>
                )}
              </div>
              {selectedPaymentMethod === method.id && (
                <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--accent-orange)' }}>
                  <span className="text-white text-sm">✓</span>
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      {errors.paymentMethod && (
        <p className="text-sm mt-4" style={{ color: 'var(--error)' }}>{errors.paymentMethod}</p>
      )}

      {selectedPaymentMethod === 'stripe' && (
        <>
          {!stripePromise ? (
            <p className="text-sm mt-4" style={{ color: 'var(--error)' }}>
              Stripe is not configured. Add NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY in your environment.
            </p>
          ) : isPreparingStripe ? (
            <p className="text-sm mt-4" style={{ color: 'var(--neutral-gray700)' }}>
              Preparing secure Stripe payment...
            </p>
          ) : stripeClientSecret ? (
            <Elements stripe={stripePromise} options={{ clientSecret: stripeClientSecret }}>
              <StripeCardForm
                onReady={(handlerFactory) => {
                  const handler = handlerFactory();
                  setStripeConfirmHandler(() => handler);
                }}
              />
            </Elements>
          ) : null}
        </>
      )}

      {/* Summary Info */}
      <div className="mt-8 p-4 rounded-md" style={{ backgroundColor: 'var(--neutral-gray300)', borderLeft: `4px solid var(--accent-orange)` }}>
        <p className="text-sm" style={{ color: 'var(--primary-main)' }}>
          <span className="font-semibold">Note:</span> You will be able to proceed with{' '}
          <span className="font-semibold">
            {PAYMENT_METHODS.find((m) => m.id === selectedPaymentMethod)?.label}
          </span>{' '}
          for payment.
        </p>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between gap-3 mt-8">
        <button
          type="button"
          onClick={() => {
            onPaymentMethodChange('cod');
            onPrevious()
          }}
          disabled={isSubmitting || loading}
          className="px-6 py-2 rounded-md font-semibold transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            backgroundColor: 'var(--neutral-gray300)',
            color: 'var(--primary-main)',
          }}
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting || loading || !selectedPaymentMethod || isPreparingStripe || isPayingStripe}
          className="px-6 py-2 text-white rounded-md font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
          style={{ backgroundColor: 'var(--accent-green)' }}
        >
          {isSubmitting || loading || isPayingStripe ? (
            <span className="flex items-center">
              <span className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
              {isPayingStripe ? 'Processing Payment...' : 'Creating Order...'}
            </span>
          ) : (
            'Complete Order'
          )}
        </button>
      </div>
    </div>
  );
}
