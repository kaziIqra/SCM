import './globals.css';

export const metadata = {
  title: 'SupplyLedger',
  description: 'Supply chain blockchain dashboard'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
