'use client';

import { useEffect, useState } from 'react';
const MOBILE_BREAKPOINT = 1024;

export default function WoohooPage() {
	const [images, setImages] = useState<string[]>([]);
	const [emojis, setEmojis] = useState<string[]>([]);
	const [isMobile, setIsMobile] = useState(true);

	useEffect(() => {
		const stored = localStorage.getItem('valentineImages');
		if (stored) {
			setImages(JSON.parse(stored));
		}
	}, []);

	useEffect(() => {
		const mq = window.matchMedia(`(min-width: ${MOBILE_BREAKPOINT}px)`);
		const update = () => setIsMobile(!mq.matches);
		update();
		mq.addEventListener('change', update);
		return () => mq.removeEventListener('change', update);
	}, []);

	return (
		<div className='min-h-screen bg-[#f5f3ef] relative overflow-x-hidden'>
			{/* Grid paper background */}
			<div
				className='absolute inset-0 opacity-30'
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
			<div className='relative z-10 container mx-auto px-4 py-8 md:py-12'>
				{/* Hero section with collage */}
				<div className='max-w-5xl mx-auto mb-12'>
					{/* Main headline with butterfly/collage effect */}
					<div className='relative mb-16 text-center slide-in'>
						<div className='relative inline-block'>
							{/* Background craft paper */}
							<div className='kraft-paper rounded-lg p-8 md:p-12 shadow-lg transform -rotate-1'>
								<h1 className='handwritten text-5xl md:text-7xl font-bold text-gray-800 mb-4'>
									Yay! They said YES!
								</h1>
								<p className='typewriter text-xl md:text-2xl text-gray-700'>
									Time to celebrate this beautiful moment
								</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
