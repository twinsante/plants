"use client";

import { Wallet, Leaf, Sparkles, Shield } from 'lucide-react';

interface WelcomeScreenProps {
  onConnect: () => void;
}

export function WelcomeScreen({ onConnect }: WelcomeScreenProps) {
  const features = [
    {
      icon: Leaf,
      title: 'Grow Digital Plants',
      description: 'Nurture your virtual plants with daily care and watch them flourish',
    },
    {
      icon: Sparkles,
      title: 'Collect NFTs',
      description: 'Each plant becomes a unique NFT that you can own and trade',
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      description: 'Built on FHEVM for fully encrypted on-chain interactions',
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-2xl">
                <Leaf className="h-10 w-10" />
              </div>
              <div className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-secondary-400 animate-pulse"></div>
            </div>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4">
            FHE Plants
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Welcome to the future of digital gardening. Grow, nurture, and collect unique plant NFTs 
            in a fully encrypted blockchain environment.
          </p>
          
          <button
            onClick={onConnect}
            className="btn-primary text-lg px-8 py-4 shadow-2xl hover:shadow-3xl"
          >
            <Wallet className="h-6 w-6 mr-3" />
            Connect Wallet to Start Growing
          </button>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {features.map((feature, index) => (
            <div key={index} className="card text-center">
              <div className="flex justify-center mb-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 text-primary-600">
                  <feature.icon className="h-8 w-8" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* How it Works */}
        <div className="card">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            How It Works
          </h2>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: '1', title: 'Connect', desc: 'Connect your MetaMask wallet' },
              { step: '2', title: 'Mint', desc: 'Get your first plant seed NFT' },
              { step: '3', title: 'Water', desc: 'Water daily to help it grow' },
              { step: '4', title: 'Collect', desc: 'Watch it evolve and bloom' },
            ].map((item, index) => (
              <div key={index} className="text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-600 text-white font-bold text-lg mx-auto mb-3">
                  {item.step}
                </div>
                <h4 className="font-semibold text-gray-900 mb-1">{item.title}</h4>
                <p className="text-sm text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
