import type { AppProps } from 'next/app';
import { Lost } from '@/components/Lost';

export default function App({ Component, pageProps }: AppProps<{ lost?: true; nonce?: string }>) {
  if (pageProps.lost) return <Lost nonce={pageProps.nonce ?? ''} />;
  return <Component {...pageProps} />;
}
