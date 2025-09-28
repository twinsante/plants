import './globals.css';

export const metadata = {
  title: "FHE Plants - Grow Your Digital Garden",
  description: "On-chain plant growing with FHEVM - Nurture, grow and collect unique plant NFTs",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
          {children}
        </div>
      </body>
    </html>
  );
}


