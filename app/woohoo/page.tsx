'use client'

import { useEffect, useState } from 'react'

export default function WoohooPage() {
  const [images, setImages] = useState<string[]>([])

  useEffect(() => {
    const stored = localStorage.getItem('valentineImages')
    if (stored) {
      setImages(JSON.parse(stored))
    }
  }, [])

  return (
    <div className="min-h-screen bg-[#f5f3ef] relative overflow-x-hidden">
      {/* Grid paper background */}
      <div 
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `
            linear-gradient(to right, #d4c5b9 1px, transparent 1px),
            linear-gradient(to bottom, #d4c5b9 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px',
        }}
      />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&family=Special+Elite&display=swap');
        
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(2deg); }
        }
        
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .handwritten {
          font-family: 'Caveat', cursive;
        }

        .typewriter {
          font-family: 'Special Elite', cursive;
        }

        .float-anim {
          animation: float 3s ease-in-out infinite;
        }

        .slide-in {
          animation: slideIn 0.8s ease-out forwards;
        }

        .paper-texture {
          background-color: #fff9f0;
          box-shadow: 
            0 4px 6px rgba(0, 0, 0, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.8);
        }

        .kraft-paper {
          background-color: #d4a574;
          background-image: 
            repeating-linear-gradient(
              45deg,
              transparent,
              transparent 10px,
              rgba(0,0,0,.02) 10px,
              rgba(0,0,0,.02) 20px
            );
        }

        .washi-tape {
          background: linear-gradient(135deg, 
            rgba(255,255,255,0.3) 0%, 
            transparent 50%, 
            rgba(0,0,0,0.1) 100%
          );
        }
      `}</style>

      {/* Main content container */}
      <div className="relative z-10 container mx-auto px-4 py-8 md:py-12">
        
        {/* Hero section with collage */}
        <div className="max-w-5xl mx-auto mb-12">
          
          {/* Main headline with butterfly/collage effect */}
          <div className="relative mb-16 text-center slide-in">
            <div className="relative inline-block">
              {/* Background craft paper */}
              <div className="kraft-paper rounded-lg p-8 md:p-12 shadow-lg transform -rotate-1">
                <h1 className="handwritten text-5xl md:text-7xl font-bold text-gray-800 mb-4">
                  Yay! They said YES!
                </h1>
                <p className="typewriter text-xl md:text-2xl text-gray-700">
                  Time to celebrate this beautiful moment
                </p>
              </div>
              
              {/* Decorative washi tape */}
              <div className="absolute -top-4 left-1/4 w-32 h-6 bg-blue-300 washi-tape transform -rotate-12 opacity-70" />
              <div className="absolute -bottom-3 right-1/4 w-24 h-6 bg-pink-300 washi-tape transform rotate-6 opacity-70" />
            </div>
          </div>

          {/* Collage section with uploaded photos */}
          {images.length > 0 && (
            <div className="relative mb-12 slide-in" style={{ animationDelay: '0.2s' }}>
              <div className="paper-texture rounded-lg p-6 md:p-10 shadow-xl">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                  {images.slice(0, 6).map((img, idx) => (
                    <div
                      key={idx}
                      className="relative float-anim"
                      style={{
                        animationDelay: `${idx * 0.2}s`,
                        transform: `rotate(${(idx % 2 === 0 ? 1 : -1) * (Math.random() * 4 + 2)}deg)`,
                      }}
                    >
                      {/* Polaroid frame */}
                      <div className="bg-white p-3 shadow-lg">
                        <div className="aspect-square overflow-hidden bg-gray-200">
                          <img
                            src={img}
                            alt={`Memory ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="mt-2 h-8 flex items-center justify-center">
                          <p className="handwritten text-sm text-gray-500">
                            Memory {idx + 1}
                          </p>
                        </div>
                      </div>
                      {/* Push pin */}
                      <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-400 border-2 border-red-600 shadow-md" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Message section */}
          <div className="relative slide-in" style={{ animationDelay: '0.4s' }}>
            <div className="paper-texture rounded-lg p-6 md:p-10 shadow-xl max-w-2xl mx-auto">
              <div className="space-y-6">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-pink-400 flex-shrink-0 flex items-center justify-center text-white font-bold">
                    1
                  </div>
                  <div className="flex-1">
                    <h3 className="handwritten text-2xl font-bold text-gray-800 mb-2">
                      Share the Love
                    </h3>
                    <p className="text-gray-600">
                      Tell them how much this means to you. A heartfelt message goes a long way!
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-red-400 flex-shrink-0 flex items-center justify-center text-white font-bold">
                    2
                  </div>
                  <div className="flex-1">
                    <h3 className="handwritten text-2xl font-bold text-gray-800 mb-2">
                      Plan Something Special
                    </h3>
                    <p className="text-gray-600">
                      Make this Valentine's Day one to remember with a thoughtful date or surprise.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-rose-400 flex-shrink-0 flex items-center justify-center text-white font-bold">
                    3
                  </div>
                  <div className="flex-1">
                    <h3 className="handwritten text-2xl font-bold text-gray-800 mb-2">
                      Keep the Magic Alive
                    </h3>
                    <p className="text-gray-600">
                      Little gestures throughout the year mean just as much as grand celebrations.
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Decorative corner fold */}
              <div className="absolute bottom-0 right-0 w-16 h-16 bg-gray-300 opacity-50"
                style={{
                  clipPath: 'polygon(100% 0, 100% 100%, 0 100%)',
                  transform: 'translate(2px, 2px)',
                }}
              />
            </div>
          </div>

          {/* Quote section */}
          <div className="relative mt-12 slide-in" style={{ animationDelay: '0.6s' }}>
            <div className="kraft-paper rounded-lg p-6 md:p-8 shadow-lg max-w-xl mx-auto transform rotate-1">
              <div className="border-4 border-dashed border-white p-6">
                <p className="handwritten text-2xl md:text-3xl text-center text-gray-800 leading-relaxed">
                  "Love is not just looking at each other, it's looking in the same direction together"
                </p>
              </div>
            </div>
          </div>

          {/* Scattered decorative elements */}
          <div className="absolute top-20 left-10 w-12 h-12 text-pink-400 opacity-30 float-anim">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
          </div>
          
          <div className="absolute bottom-40 right-10 w-10 h-10 text-red-300 opacity-30 float-anim" style={{ animationDelay: '1s' }}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <polygon points="12,2 15,10 24,10 17,15 20,23 12,18 4,23 7,15 0,10 9,10"/>
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
