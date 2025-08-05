import { useEffect } from 'react';

declare global {
  interface Window {
    $sleek: unknown;
    SLEEK_PRODUCT_ID: number;
  }
}

const SleekplanWidget = () => {
  useEffect(() => {
    // Set global config
    window.$sleek = [];
    window.SLEEK_PRODUCT_ID = import.meta.env.VITE_SLEEK_PRODUCT_ID;

    // Create and append script
    const script = document.createElement('script');
    script.src = 'https://client.sleekplan.com/sdk/e.js';
    script.async = true;
    document.head.appendChild(script);

    return () => {
      // Optional cleanup if needed
      document.head.removeChild(script);
    };
  }, []);

  return null; // This component does not render anything
};

export default SleekplanWidget;
