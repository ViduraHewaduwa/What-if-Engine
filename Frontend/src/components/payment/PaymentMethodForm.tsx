import React, { useState } from 'react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import { usePayment } from '../../context/PaymentContext';

interface PaymentMethodFormProps {
  onSuccess: (paymentMethodId: string) => void;
  onCancel?: () => void;
  loading?: boolean;
  submitButtonText?: string;
}

export const PaymentMethodForm: React.FC<PaymentMethodFormProps> = ({
  onSuccess,
  onCancel,
  loading = false,
  submitButtonText = 'Save Payment Method',
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const { paymentService, error, clearError } = usePayment();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardError, setCardError] = useState<string>('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!stripe || !elements || !paymentService) {
      return;
    }

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      return;
    }

    try {
      setIsProcessing(true);
      setCardError('');
      clearError();

      // Create payment method
      const paymentMethod = await paymentService.createPaymentMethod(cardElement);
      
      // Call success handler with payment method ID
      onSuccess(paymentMethod.id);
    } catch (err: any) {
      console.error('Payment method creation failed:', err);
      setCardError(err.message || 'Failed to create payment method');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCardChange = (event: any) => {
    if (event.error) {
      setCardError(event.error.message);
    } else {
      setCardError('');
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#E3E3E3',
        backgroundColor: 'transparent',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        '::placeholder': {
          color: '#A0A0A0',
        },
        iconColor: '#4285f4',
      },
      invalid: {
        color: '#ff6b6b',
        iconColor: '#ff6b6b',
      },
    },
    hidePostalCode: false,
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="form-group">
        <label className="block text-sm font-medium mb-2">
          Card Information
        </label>
        <div className="input-field p-4">
          <CardElement
            options={cardElementOptions}
            onChange={handleCardChange}
          />
        </div>
      </div>

      {/* Card Error */}
      {cardError && (
        <div className="error-text">
          {cardError}
        </div>
      )}

      {/* Payment Error */}
      {error && (
        <div className="error-text">
          {error.message}
        </div>
      )}

      {/* Form Actions */}
      <div className="form-row mt-6">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isProcessing || loading}
            className="btn-secondary interactive-element"
          >
            Cancel
          </button>
        )}
        
        <button
          type="submit"
          disabled={!stripe || isProcessing || loading}
          className="btn-primary interactive-element flex-center"
        >
          {(isProcessing || loading) ? (
            <>
              <div className="spinner mr-2" />
              Processing...
            </>
          ) : (
            submitButtonText
          )}
        </button>
      </div>

      {/* Security Notice */}
      <div className="mt-4 text-xs text-secondary text-center">
        <div className="flex items-center justify-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          Secured by Stripe
        </div>
      </div>
    </form>
  );
};