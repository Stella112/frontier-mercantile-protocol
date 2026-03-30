import './globals.css';
import { SuiProvider } from './context/sui-provider';

export const metadata = {
  title: 'Frontier Mercantile Protocol',
  description: 'Decentralized Mercenary Bounty Board for EVE Frontier',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SuiProvider>
          {children}
        </SuiProvider>
      </body>
    </html>
  );
}
