import React, { useEffect, useState } from 'react';
import { usePayment } from '../../context/PaymentContext';
import type { GooglePayPaymentData } from '../../types/payment';

interface GooglePayButtonProps {
  amount: number; // Amount in cents
  onSuccess: () => void;
  onError?: (error: string) => void;
  disabled?: boolean;
}

declare global {
  interface Window {
    google?: {
      payments: {
        api: {
          PaymentsClient: new (options: any) => any;
        };
      };
    };
  }
}

export const GooglePayButton: React.FC<GooglePayButtonProps> = ({
  amount,
  onSuccess,
  onError,
  disabled = false,
}) => {
  const { paymentService } = usePayment();
  const [isGooglePayReady, setIsGooglePayReady] = useState(false);
  const [paymentsClient, setPaymentsClient] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const initializeGooglePay = async () => {
      try {
        // Load Google Pay API
        if (!window.google?.payments?.api) {
          const script = document.createElement('script');
          script.src = 'https://pay.google.com/gp/p/js/pay.js';
          script.onload = () => initializePaymentsClient();
          document.head.appendChild(script);
        } else {
          initializePaymentsClient();
        }
      } catch (error) {
        console.error('Failed to initialize Google Pay:', error);
        onError?.('Failed to initialize Google Pay');
      }
    };

    const initializePaymentsClient = () => {
      if (!window.google?.payments?.api || !paymentService) return;

      const client = new window.google.payments.api.PaymentsClient({
        environment: 'TEST', // Change to 'PRODUCTION' for live
      });

      setPaymentsClient(client);
      checkGooglePayReadiness(client);
    };

    const checkGooglePayReadiness = async (client: any) => {
      try {
        const configuration = paymentService!.getGooglePayConfiguration(amount);
        const isReadyToPay = await client.isReadyToPay({
          apiVersion: 2,
          apiVersionMinor: 0,
          allowedPaymentMethods: configuration.allowedPaymentMethods,
        });

        setIsGooglePayReady(isReadyToPay.result);
      } catch (error) {
        console.error('Google Pay readiness check failed:', error);
        setIsGooglePayReady(false);
      }
    };

    if (paymentService) {
      initializeGooglePay();
    }
  }, [paymentService, amount, onError]);

  const handleGooglePayClick = async () => {
    if (!paymentsClient || !paymentService || isProcessing || disabled) {
      return;
    }

    try {
      setIsProcessing(true);

      const configuration = paymentService.getGooglePayConfiguration(amount);
      
      const paymentDataRequest = {
        apiVersion: 2,
        apiVersionMinor: 0,
        ...configuration,
      };

      const paymentData: GooglePayPaymentData = await paymentsClient.loadPaymentData(paymentDataRequest);
      
      // Process the payment through our backend
      await paymentService.processGooglePayPayment(paymentData, amount);
      
      onSuccess();
    } catch (error: any) {
      console.error('Google Pay payment failed:', error);
      
      if (error.statusCode === 'CANCELED') {
        // User canceled the payment, don't show error
        return;
      }
      
      const errorMessage = error.message || 'Google Pay payment failed';
      onError?.(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isGooglePayReady || !paymentService) {
    return null;
  }

  return (
    <button
      onClick={handleGooglePayClick}
      disabled={disabled || isProcessing}
      className={`
        relative overflow-hidden rounded-lg transition-all duration-200
        ${disabled || isProcessing 
          ? 'opacity-50 cursor-not-allowed' 
          : 'hover:shadow-lg interactive-element'
        }
      `}
      style={{
        background: '#000',
        border: '1px solid #dadce0',
        minHeight: '48px',
        minWidth: '240px',
      }}
    >
      {isProcessing ? (
        <div className="flex items-center justify-center gap-2 px-6 py-3">
          <div className="spinner" />
          <span className="text-white text-sm font-medium">Processing...</span>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2 px-6 py-3">
          <svg
            width="18"
            height="7"
            viewBox="0 0 18 7"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M7.3584 0.8999H4.8584V6.0999H7.3584C8.7584 6.0999 9.7584 5.0999 9.7584 3.4999C9.7584 1.8999 8.7584 0.8999 7.3584 0.8999ZM7.2584 5.1999H5.7584V1.7999H7.2584C8.1584 1.7999 8.8584 2.4999 8.8584 3.4999C8.8584 4.4999 8.1584 5.1999 7.2584 5.1999Z"
              fill="white"
            />
            <path
              d="M12.6584 2.7999C11.9584 2.7999 11.3584 3.1999 11.0584 3.7999H10.9584V2.8999H10.1584V6.0999H11.0584V4.4999C11.0584 3.8999 11.4584 3.4999 12.0584 3.4999C12.6584 3.4999 13.0584 3.8999 13.0584 4.4999V6.0999H13.9584V4.3999C13.9584 3.3999 13.3584 2.7999 12.6584 2.7999Z"
              fill="white"
            />
            <path
              d="M16.6584 2.7999C15.5584 2.7999 14.7584 3.5999 14.7584 4.4999C14.7584 5.3999 15.5584 6.1999 16.6584 6.1999C17.7584 6.1999 18.5584 5.3999 18.5584 4.4999C18.5584 3.5999 17.7584 2.7999 16.6584 2.7999ZM16.6584 5.4999C16.0584 5.4999 15.6584 5.0999 15.6584 4.4999C15.6584 3.8999 16.0584 3.4999 16.6584 3.4999C17.2584 3.4999 17.6584 3.8999 17.6584 4.4999C17.6584 5.0999 17.2584 5.4999 16.6584 5.4999Z"
              fill="white"
            />
            <path
              d="M2.8584 2.7999C1.7584 2.7999 0.958398 3.5999 0.958398 4.4999C0.958398 5.3999 1.7584 6.1999 2.8584 6.1999C3.5584 6.1999 4.1584 5.8999 4.4584 5.3999H4.5584V5.9999C4.5584 6.5999 4.1584 6.9999 3.5584 6.9999C3.0584 6.9999 2.7584 6.6999 2.6584 6.2999H1.7584C1.8584 7.0999 2.6584 7.6999 3.5584 7.6999C4.6584 7.6999 5.4584 6.9999 5.4584 5.9999V2.8999H4.5584V3.5999H4.4584C4.1584 3.0999 3.5584 2.7999 2.8584 2.7999ZM2.9584 5.4999C2.3584 5.4999 1.9584 5.0999 1.9584 4.4999C1.9584 3.8999 2.3584 3.4999 2.9584 3.4999C3.5584 3.4999 3.9584 3.8999 3.9584 4.4999C3.9584 5.0999 3.5584 5.4999 2.9584 5.4999Z"
              fill="white"
            />
          </svg>
          <span className="text-white text-sm font-medium">Pay</span>
        </div>
      )}
    </button>
  );
};