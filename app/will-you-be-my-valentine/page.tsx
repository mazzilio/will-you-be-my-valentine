'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

interface ScrapbookImage {
	id: string;
	src: string;
	x: number;
	y: number;
	rotation: number;
	scale: number;
	emoji?: string;
	accessory?: {
		src: string;
		isFalling?: boolean;
		isAppearing?: boolean;
	};
}

interface Sticker {
	id: string;
	src: string;
	x: number;
	y: number;
	rotation: number;
	scale: number;
}

interface Heart {
	id: number;
	x: number;
	y: number;
	vx: number;
	vy: number;
	opacity: number;
	scale: number;
}

const placeholderStickers = [
	{ id: 's1', src: '/stickers/star.png' },
	{ id: 's2', src: '/stickers/strawberry.png' },
	{ id: 's3', src: '/stickers/note.png' },
	{ id: 's4', src: '/stickers/flower.png' },
	{ id: 's5', src: '/stickers/apple.png' },
	{ id: 's6', src: '/stickers/ticket.png' },
	{ id: 's7', src: '/stickers/cats.png' },
	{ id: 's8', src: '/stickers/cherry.png' },
	{ id: 's9', src: '/stickers/flower1.png' },
	{ id: 's10', src: '/stickers/miffy.png' },
	{ id: 's11', src: '/stickers/star1.png' },
	{ id: 's12', src: '/stickers/twig.png' },
	{ id: 's13', src: '/stickers/camera.png' },
	{ id: 's14', src: '/stickers/crayons.png' },
	{ id: 's15', src: '/stickers/finn.png' },
	{ id: 's16', src: '/stickers/heart.png' },
	{ id: 's17', src: '/stickers/heartbutter.png' },
	{ id: 's18', src: '/stickers/heartfabric.png' },
	{ id: 's19', src: '/stickers/heartletter.png' },
	{ id: 's20', src: '/stickers/heartlock.png' },
	{ id: 's21', src: '/stickers/heartpizza.png' },
	{ id: 's22', src: '/stickers/hearttoast.png' },
	{ id: 's23', src: '/stickers/jammydodger.png' },
	{ id: 's24', src: '/stickers/jiji.png' },
	{ id: 's25', src: '/stickers/miffybread.png' },
];

const accessories = [
	'/pins/clip1.png',
	'/pins/clip.png',
	'/pins/clip2.png',
	'/pins/clip3.png',
	'/pins/clip4.png',
	'/pins/pin1.png',
	'/pins/pin2.png',
	'/pins/bow.png',
	'/pins/bow1.png',
];

const getRandomAccessory = () => {
	return accessories[Math.floor(Math.random() * accessories.length)];
};

const POLAROID_EMOJIS = [
	'❤️',
	'💕',
	'💖',
	'🌸',
	'🌷',
	'🌹',
	'✨',
	'🦋',
	'🍓',
	'🐱',
	'😊',
	'💗',
	'💝',
	'🌺',
	'🩷',
	'💌',
	'🥰',
	'🌼',
	'🫶',
	'💐',
	'⭐',
	'🐰',
	'🧁',
	'🎀',
];
const getRandomEmoji = () =>
	POLAROID_EMOJIS[Math.floor(Math.random() * POLAROID_EMOJIS.length)];

const FloatingHearts = ({ hearts }: { hearts: Heart[] }) => {
	return (
		<div className='fixed inset-0 pointer-events-none z-50'>
			{hearts.map((heart) => (
				<div
					key={heart.id}
					style={{
						position: 'fixed',
						left: `${heart.x}px`,
						top: `${heart.y}px`,
						opacity: heart.opacity,
						transform: `scale(${heart.scale})`,
						transition: 'all 0.1s linear',
					}}
					className='text-pink-400'
				>
					<svg
						xmlns='http://www.w3.org/2000/svg'
						width='20'
						height='20'
						viewBox='0 0 24 24'
						fill='none'
						stroke='currentColor'
						strokeWidth='2'
						strokeLinecap='round'
						strokeLinejoin='round'
					>
						<path d='M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z' />
					</svg>
				</div>
			))}
		</div>
	);
};

export default function ValentinePage() {
	const router = useRouter();
	const [images, setImages] = useState<ScrapbookImage[]>([]);
	const [selectedImageIds, setSelectedImageIds] = useState<string[]>([]);
	const [stickers, setStickers] = useState<Sticker[]>([]);
	const [draggedImageId, setDraggedImageId] = useState<string | null>(null);
	const [draggedStickerId, setDraggedStickerId] = useState<string | null>(
		null,
	);
	const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
	const [noButtonX, setNoButtonX] = useState(0);
	const [noButtonY, setNoButtonY] = useState(0);
	const [yesScale, setYesScale] = useState(1);
	const [playfulText, setPlayfulText] = useState('');
	const [textIndex, setTextIndex] = useState(0);
	const [isMobile, setIsMobile] = useState(false);
	const [boardMinHeight, setBoardMinHeight] = useState<number | null>(null);
	const [noClickCount, setNoClickCount] = useState(0);
	const [answered, setAnswered] = useState(false);
	const [hearts, setHearts] = useState<Heart[]>([]);
	const [lastHeartTime, setLastHeartTime] = useState(0);
	const [showAlert, setShowAlert] = useState(false);
	const [imagesMoved, setImagesMoved] = useState(0);
	const [stickersAdded, setStickersAdded] = useState(0);
	const noButtonRef = useRef<HTMLButtonElement>(null);
	const yesButtonRef = useRef<HTMLButtonElement>(null);
	const heartIdRef = useRef(0);
	const imagesContainerRef = useRef<HTMLDivElement>(null);
	const positionsAdjustedRef = useRef(false);
	const stickerCountRef = useRef(0);

	// Load images from localStorage (uploaded or defaults – same treatment)
	useEffect(() => {
		let savedImages = localStorage.getItem('valentineImages');
		if (!savedImages) {
			savedImages = localStorage.getItem('valentineDefaults');
		}
		if (savedImages) {
			try {
				const parsed = JSON.parse(savedImages);
				// Start with neutral positions; position effect will set grid for mobile/desktop
				positionsAdjustedRef.current = false;
				const scrapbookImages: ScrapbookImage[] = parsed.map(
					(src: string, index: number) => ({
						id: `img-${index}`,
						src,
						x: 0,
						y: 0,
						rotation: 0,
						scale: 0.8,
						accessory: undefined,
					}),
				);

				setImages(scrapbookImages);

				// Initialize random values, accessories, and emoji after mount (client-side only)
				setTimeout(() => {
					setImages((prevImages) =>
						prevImages.map((img) => ({
							...img,
							rotation: (Math.random() - 0.5) * 20,
							scale: 0.7 + Math.random() * 0.2,
							emoji: getRandomEmoji(),
							accessory: {
								src: getRandomAccessory(),
								isFalling: false,
								isAppearing: true,
							},
						})),
					);
				}, 100);
			} catch (e) {
				console.error('Failed to load images', e);
			}
		}
	}, []);

	// Center polaroid positions in the same grid for both uploaded and default images (mobile + desktop)
	useEffect(() => {
		if (images.length === 0) return;
		if (positionsAdjustedRef.current) return;

		const adjust = () => {
			const container = imagesContainerRef.current;
			if (!container) {
				requestAnimationFrame(adjust);
				return;
			}

			const rect = container.getBoundingClientRect();
			const isNarrow = window.innerWidth < 768;
			const isDesktop = window.innerWidth >= 1024;
			// Same layout rules for any image source (uploaded or defaults)
			const cols = isNarrow
				? Math.min(3, images.length)
				: isDesktop && images.length > 6
					? Math.min(4, images.length)
					: Math.min(3, images.length);
			const polaroidW = isNarrow ? 56 : 160;
			const polaroidH = isNarrow ? 72 : 220;
			const gapX = isNarrow ? polaroidW + 36 : polaroidW - 26;
			const gapY = isNarrow ? polaroidH - 20 : polaroidH - 28;
			const edgePad = isNarrow ? 10 : 24;
			const startX =
				rect.width / 2 - ((cols - 1) / 2) * gapX - polaroidW / 2;
			const startY = rect.height * (isNarrow ? 0.1 : 0.14);

			if (isNarrow) {
				setBoardMinHeight(null);
			} else {
				const rows = Math.ceil(images.length / cols);
				const neededHeight = startY + rows * gapY + edgePad * 2;
				setBoardMinHeight(neededHeight);
			}

			const newImages = images.map((img, index) => {
				const col = index % cols;
				const row = Math.floor(index / cols);
				return {
					...img,
					x: Math.max(edgePad, startX + col * gapX),
					y: Math.max(edgePad, startY + row * gapY),
				};
			});

			positionsAdjustedRef.current = true;
			setImages(newImages);
		};

		// Run after layout so container dimensions are correct for both uploads and defaults
		requestAnimationFrame(() => {
			requestAnimationFrame(adjust);
		});
	}, [images.length, isMobile]);

	// Detect mobile (match woohoo: 1024 so desktop shows all)
	useEffect(() => {
		const isMobileDevice = () => window.innerWidth < 1024;
		setIsMobile(isMobileDevice());
		const handleResize = () => setIsMobile(isMobileDevice());
		window.addEventListener('resize', handleResize);
		return () => window.removeEventListener('resize', handleResize);
	}, []);

	// Heart animation loop
	useEffect(() => {
		const animationInterval = setInterval(() => {
			setHearts((prevHearts) => {
				return prevHearts
					.map((heart) => ({
						...heart,
						y: heart.y - heart.vy,
						x: heart.x + heart.vx,
						vy: heart.vy + 0.03,
						opacity: heart.opacity - 0.012,
						scale: heart.scale + 0.004,
					}))
					.filter((heart) => heart.opacity > 0);
			});
		}, 50);
		return () => clearInterval(animationInterval);
	}, []);

	const createHeart = (x: number, y: number) => {
		const newHeart: Heart = {
			id: heartIdRef.current++,
			x,
			y,
			vx: (Math.random() - 0.5) * 0.8,
			vy: Math.random() * 0.8 + 0.3,
			opacity: 1,
			scale: 1,
		};
		setHearts((prev) => [...prev, newHeart]);
	};

	// Handle image dragging (supports pointer events)
	const handleImageMouseDown = (e: any, imageId: string) => {
		if (answered) return;
		setDraggedImageId(imageId);

		// Trigger accessory fall animation
		setImages(
			images.map((img) =>
				img.id === imageId && img.accessory
					? {
							...img,
							accessory: {
								...img.accessory,
								isFalling: true,
								isAppearing: false,
							},
						}
					: img,
			),
		);

		const image = images.find((img) => img.id === imageId);
		if (image && imagesContainerRef.current) {
			const container =
				imagesContainerRef.current.getBoundingClientRect();
			setDragOffset({
				x: e.clientX - container.left - image.x,
				y: e.clientY - container.top - image.y,
			});
		}
	};

	// Handle sticker dragging from panel
	const handleStickerMouseDown = (
		e: React.MouseEvent,
		stickerSrc: string,
	) => {
		if (answered) return;
		e.preventDefault();
		const stickerId = `placed-${stickerCountRef.current++}`;
		const newSticker: Sticker = {
			id: stickerId,
			src: stickerSrc,
			x: Math.random() * 200,
			y: Math.random() * 200,
			rotation: Math.random() * 20 - 10,
			scale: isMobile ? 0.5 : 0.8,
		};
		setStickers([...stickers, newSticker]);
		setDraggedStickerId(stickerId);
	};

	// Handle already placed sticker dragging
	const handlePlacedStickerMouseDown = (e: any, stickerId: string) => {
		if (answered) return;
		setDraggedStickerId(stickerId);
		const sticker = stickers.find((s) => s.id === stickerId);
		if (sticker && imagesContainerRef.current) {
			const container =
				imagesContainerRef.current.getBoundingClientRect();
			setDragOffset({
				x: e.clientX - container.left - sticker.x,
				y: e.clientY - container.top - sticker.y,
			});
		}
	};

	const handleMouseMove = (e: React.MouseEvent) => {
		if (draggedImageId && imagesContainerRef.current && !answered) {
			const container =
				imagesContainerRef.current.getBoundingClientRect();
			setImages(
				images.map((img) =>
					img.id === draggedImageId
						? {
								...img,
								x: Math.max(
									0,
									Math.min(
										e.clientX -
											container.left -
											dragOffset.x,
										container.width - 120,
									),
								),
								y: Math.max(
									0,
									Math.min(
										e.clientY -
											container.top -
											dragOffset.y,
										container.height - 120,
									),
								),
							}
						: img,
				),
			);
		}

		if (draggedStickerId && imagesContainerRef.current && !answered) {
			const container =
				imagesContainerRef.current.getBoundingClientRect();
			setStickers(
				stickers.map((s) =>
					s.id === draggedStickerId
						? {
								...s,
								x: Math.max(
									0,
									Math.min(
										e.clientX -
											container.left -
											dragOffset.x,
										container.width - 80,
									),
								),
								y: Math.max(
									0,
									Math.min(
										e.clientY -
											container.top -
											dragOffset.y,
										container.height - 80,
									),
								),
							}
						: s,
				),
			);
		}
	};

	const handleMouseUp = () => {
		// Add new accessory when drag ends
		if (draggedImageId) {
			setImagesMoved((prev) => prev + 1);
			setTimeout(() => {
				setImages((prevImages) =>
					prevImages.map((img) =>
						img.id === draggedImageId
							? {
									...img,
									accessory: {
										src: getRandomAccessory(),
										isFalling: false,
										isAppearing: true,
									},
								}
							: img,
					),
				);
			}, 300);
		}

		setDraggedImageId(null);
		setDraggedStickerId(null);
	};

	// Show alert after user has moved 3 images or added 3 stickers
	useEffect(() => {
		const totalInteractions = imagesMoved + stickersAdded;
		if (totalInteractions >= 3 && !showAlert && !answered) {
			setTimeout(() => {
				setShowAlert(true);
			}, 500);
		}
	}, [imagesMoved, stickersAdded, showAlert, answered]);

	// Show alert after 20 seconds if user hasn't interacted with images/stickers
	useEffect(() => {
		const timer = setTimeout(() => {
			setShowAlert(true);
		}, 10000);
		return () => clearTimeout(timer);
	}, []);

	// Mouse move tracking for desktop
	useEffect(() => {
		if (isMobile) return;

		const handleMouseMove = (e: MouseEvent) => {
			const now = Date.now();
			if (now - lastHeartTime > 30) {
				createHeart(e.clientX, e.clientY);
				setLastHeartTime(now);
			}

			// Make no button move smoothly away from cursor
			if (noButtonRef.current) {
				const buttonRect = noButtonRef.current.getBoundingClientRect();
				const buttonCenterX = buttonRect.left + buttonRect.width / 2;
				const buttonCenterY = buttonRect.top + buttonRect.height / 2;

				const distance = Math.sqrt(
					(e.clientX - buttonCenterX) ** 2 +
						(e.clientY - buttonCenterY) ** 2,
				);

				if (distance < 120) {
					// Calculate direction away from cursor
					const angle = Math.atan2(
						buttonCenterY - e.clientY,
						buttonCenterX - e.clientX,
					);

					// Smooth movement: move gradually based on how close cursor is
					const moveSpeed = 0.3;
					const pushDistance = (120 - distance) * moveSpeed;

					const moveX = Math.cos(angle) * pushDistance;
					const moveY = Math.sin(angle) * pushDistance;

					// Calculate new position with boundary constraints
					const newX = noButtonX + moveX;
					const newY = noButtonY + moveY;

					// Get button dimensions for boundary checking
					const buttonWidth = buttonRect.width;
					const buttonHeight = buttonRect.height;
					const margin = 20; // Keep button 20px away from edges

					// Constrain to viewport bounds
					const maxX =
						window.innerWidth -
						buttonCenterX -
						buttonWidth / 2 -
						margin;
					const minX = -buttonCenterX + buttonWidth / 2 + margin;
					const maxY =
						window.innerHeight -
						buttonCenterY -
						buttonHeight / 2 -
						margin;
					const minY = -buttonCenterY + buttonHeight / 2 + margin;

					const constrainedX = Math.max(minX, Math.min(maxX, newX));
					const constrainedY = Math.max(minY, Math.min(maxY, newY));

					setNoButtonX(constrainedX);
					setNoButtonY(constrainedY);
				}
			}

			// Yes button grows as mouse approaches
			if (yesButtonRef.current) {
				const buttonRect = yesButtonRef.current.getBoundingClientRect();
				const buttonCenterX = buttonRect.left + buttonRect.width / 2;
				const buttonCenterY = buttonRect.top + buttonRect.height / 2;

				const distanceFromButton = Math.sqrt(
					(e.clientX - buttonCenterX) ** 2 +
						(e.clientY - buttonCenterY) ** 2,
				);

				const maxDistance = 300;
				const scale = Math.max(1, 2 - distanceFromButton / maxDistance);
				setYesScale(scale);
			}
		};

		window.addEventListener('mousemove', handleMouseMove);
		return () => window.removeEventListener('mousemove', handleMouseMove);
	}, [isMobile, lastHeartTime]);

	const handleNoClick = () => {
		if (isMobile) {
			setNoClickCount((prev) => prev + 1);
			setYesScale(1.5 + noClickCount * 0.5);

			if (yesButtonRef.current) {
				const rect = yesButtonRef.current.getBoundingClientRect();
				const centerX = rect.left + rect.width / 2;
				const centerY = rect.top + rect.height / 2;

				for (let i = 0; i < 5; i++) {
					setTimeout(() => {
						createHeart(centerX, centerY);
					}, i * 50);
				}
			}
		} else {
			router.push('/no');
		}
	};

	const handleYesClick = () => {
		router.push('/woohoo');
	};

	return (
		<div
			className='min-h-screen flex flex-col md:flex-row relative overflow-hidden'
			style={{
				backgroundImage: `linear-gradient(rgba(255,255,255,0.55), rgba(255,255,255,0.55)), url('/bg/paper2.jpg')`,
				backgroundBlendMode: 'normal',
				filter: 'brightness(0.98) saturate(0.95)',
			}}
			onMouseMove={handleMouseMove}
			onPointerMove={handleMouseMove as any}
			onMouseUp={handleMouseUp}
			onPointerUp={handleMouseUp as any}
			onMouseLeave={handleMouseUp}
			onPointerLeave={handleMouseUp as any}
		>
			<FloatingHearts hearts={hearts} />

			<style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&display=swap');

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        
        @keyframes heartbeat {
          0%, 100% { transform: scale(1); }
          25% { transform: scale(1.1); }
          50% { transform: scale(1); }
        }

        @keyframes typewriter {
          0% { 
            width: 0;
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          100% { 
            width: 100%;
            opacity: 1;
          }
        }

        @keyframes blink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
        
        @keyframes accessoryFall {
          0% {
            transform: translate(-50%, 0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translate(-50%, 200px) rotate(180deg);
            opacity: 0;
          }
        }
        
        @keyframes accessoryAppear {
          0% {
            transform: translate(-50%, -20px) scale(0);
            opacity: 0;
          }
          50% {
            transform: translate(-50%, -5px) scale(1.2);
          }
          100% {
            transform: translate(-50%, 0) scale(1);
            opacity: 1;
          }
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        .animate-heartbeat {
          animation: heartbeat 1.5s ease-in-out infinite;
        }
        
        .accessory-fall {
          animation: accessoryFall 0.6s ease-in forwards;
        }
        
        .accessory-appear {
          animation: accessoryAppear 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards;
        }
        
        @keyframes scaleIn {
          0% {
            transform: scale(0.7);
            opacity: 0;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        
        .animate-scale-in {
          animation: scaleIn 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards;
        }
        
        @keyframes fadeIn {
          0% {
            opacity: 0;
            transform: translateY(-10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fade-in {
          animation: fadeIn 0.6s ease-out forwards;
        }

        .written-text {
          font-family: 'Caveat', cursive;
          font-size: 3rem;
          font-weight: 700;
          color: #dc2626;
          position: relative;
          display: inline-block;
          white-space: nowrap;
          overflow: hidden;
          animation: typewriter 3s steps(30, end) forwards;
        }

        .written-text::after {
          content: '';
          position: absolute;
          right: 0;
          top: 0;
          bottom: 0;
          width: 2px;
          background-color: #dc2626;
          animation: blink 1s step-end infinite;
          animation-delay: 3s;
        }

        .scrapbook-button {
          font-family: 'Caveat', cursive;
          letter-spacing: 0.5px;
        }

        @media (max-width: 768px) {
          .written-text {
            font-size: 2rem;
          }
        }
      `}</style>

			{/* Decorative sticker elements - scattered across entire page (more prominent) */}
			<img
				src='/stickers/flower.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[84px] opacity-70 sticker-float z-0 pointer-events-none'
				style={
					{
						top: '5%',
						left: '3%',
						'--rotate-start': '12deg',
						'--duration': '6s',
						'--delay': '0s',
					} as any
				}
			/>
			<img
				src='/stickers/cats.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[96px] opacity-70 sticker-wiggle z-0 pointer-events-none'
				style={
					{
						top: '12%',
						right: '5%',
						'--rotate-start': '-6deg',
						'--duration': '5s',
						'--delay': '1s',
					} as any
				}
			/>
			<img
				src='/stickers/star.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[76px] opacity-70 sticker-float z-0 pointer-events-none'
				style={
					{
						bottom: '15%',
						left: '8%',
						'--rotate-start': '-12deg',
						'--duration': '7s',
						'--delay': '2s',
					} as any
				}
			/>
			<img
				src='/stickers/flower1.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[92px] opacity-70 sticker-wiggle z-0 pointer-events-none'
				style={
					{
						bottom: '8%',
						right: '4%',
						'--rotate-start': '6deg',
						'--duration': '6.5s',
						'--delay': '0.5s',
					} as any
				}
			/>
			<img
				src='/stickers/cherry.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[78px] opacity-70 sticker-float z-0 pointer-events-none'
				style={
					{
						top: '48%',
						left: '2%',
						'--rotate-start': '-3deg',
						'--duration': '5.5s',
						'--delay': '1.5s',
					} as any
				}
			/>
			<img
				src='/stickers/strawberry.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[86px] opacity-70 sticker-wiggle z-0 pointer-events-none'
				style={
					{
						top: '25%',
						right: '12%',
						'--rotate-start': '12deg',
						'--duration': '6s',
						'--delay': '2.5s',
					} as any
				}
			/>
			<img
				src='/stickers/miffy.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[88px] opacity-70 sticker-float z-0 pointer-events-none'
				style={
					{
						bottom: '32%',
						right: '3%',
						'--rotate-start': '-6deg',
						'--duration': '7s',
						'--delay': '1s',
					} as any
				}
			/>
			<img
				src='/stickers/star1.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[74px] opacity-70 sticker-wiggle z-0 pointer-events-none'
				style={
					{
						top: '65%',
						left: '6%',
						'--rotate-start': '25deg',
						'--duration': '5s',
						'--delay': '0s',
					} as any
				}
			/>
			<img
				src='/stickers/twig.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[70px] opacity-70 sticker-float z-0 pointer-events-none'
				style={
					{
						top: '38%',
						right: '18%',
						'--rotate-start': '-15deg',
						'--duration': '6.5s',
						'--delay': '3s',
					} as any
				}
			/>
			<img
				src='/stickers/star1.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[80px] opacity-70 sticker-wiggle z-0 pointer-events-none'
				style={
					{
						bottom: '42%',
						left: '15%',
						'--rotate-start': '8deg',
						'--duration': '6s',
						'--delay': '2s',
					} as any
				}
			/>
			<img
				src='/stickers/star.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[72px] opacity-70 sticker-float z-0 pointer-events-none'
				style={
					{
						top: '78%',
						right: '22%',
						'--rotate-start': '-25deg',
						'--duration': '7s',
						'--delay': '0.5s',
					} as any
				}
			/>
			<img
				src='/stickers/star.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[72px] opacity-70 sticker-wiggle z-0 pointer-events-none'
				style={
					{
						bottom: '55%',
						left: '22%',
						'--rotate-start': '35deg',
						'--duration': '5.5s',
						'--delay': '1.5s',
					} as any
				}
			/>
			<img
				src='/stickers/flower.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[80px] opacity-70 sticker-float z-0 pointer-events-none'
				style={
					{
						top: '90%',
						left: '45%',
						'--rotate-start': '-18deg',
						'--duration': '6s',
						'--delay': '2.5s',
					} as any
				}
			/>
			<img
				src='/stickers/star.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[80px] opacity-70 sticker-wiggle z-0 pointer-events-none'
				style={
					{
						top: '3%',
						left: '50%',
						'--rotate-start': '22deg',
						'--duration': '7s',
						'--delay': '1s',
					} as any
				}
			/>
			<img
				src='/stickers/cherry.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[78px] opacity-70 sticker-float z-0 pointer-events-none'
				style={
					{
						bottom: '68%',
						right: '35%',
						'--rotate-start': '-8deg',
						'--duration': '5.5s',
						'--delay': '3s',
					} as any
				}
			/>

			{/* Extra stickers for clarity */}
			<img
				src='/stickers/apple.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[84px] opacity-75 sticker-float z-0 pointer-events-none'
				style={
					{
						left: '12%',
						top: '28%',
						'--rotate-start': '-10deg',
						'--duration': '6s',
						'--delay': '0.8s',
					} as any
				}
			/>
			<img
				src='/stickers/note.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[72px] opacity-75 sticker-wiggle z-0 pointer-events-none'
				style={
					{
						right: '18%',
						top: '40%',
						'--rotate-start': '8deg',
						'--duration': '5.5s',
						'--delay': '1.2s',
					} as any
				}
			/>
			<img
				src='/stickers/ticket.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[78px] opacity-75 sticker-float z-0 pointer-events-none'
				style={
					{
						left: '5%',
						bottom: '25%',
						'--rotate-start': '12deg',
						'--duration': '6.2s',
						'--delay': '2s',
					} as any
				}
			/>
			<img
				src='/stickers/twig.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[70px] opacity-75 sticker-wiggle z-0 pointer-events-none'
				style={
					{
						right: '8%',
						bottom: '20%',
						'--rotate-start': '-6deg',
						'--duration': '6.7s',
						'--delay': '1.6s',
					} as any
				}
			/>
			<img
				src='/stickers/star1.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[78px] opacity-75 sticker-float z-0 pointer-events-none'
				style={
					{
						left: '30%',
						bottom: '10%',
						'--rotate-start': '6deg',
						'--duration': '7s',
						'--delay': '0.6s',
					} as any
				}
			/>
			<img
				src='/stickers/strawberry.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[86px] opacity-75 sticker-wiggle z-0 pointer-events-none'
				style={
					{
						left: '50%',
						top: '18%',
						'--rotate-start': '14deg',
						'--duration': '6.1s',
						'--delay': '1.4s',
					} as any
				}
			/>
			<img
				src='/stickers/heart.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[76px] opacity-75 sticker-float z-0 pointer-events-none'
				style={
					{
						right: '12%',
						top: '22%',
						'--rotate-start': '-12deg',
						'--duration': '5.8s',
						'--delay': '2.2s',
					} as any
				}
			/>
			<img
				src='/stickers/camera.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[70px] opacity-75 sticker-wiggle z-0 pointer-events-none'
				style={
					{
						left: '22%',
						top: '8%',
						'--rotate-start': '5deg',
						'--duration': '6.3s',
						'--delay': '0.4s',
					} as any
				}
			/>
			<img
				src='/stickers/flower1.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[74px] opacity-75 sticker-float z-0 pointer-events-none'
				style={
					{
						right: '5%',
						bottom: '35%',
						'--rotate-start': '9deg',
						'--duration': '5.6s',
						'--delay': '1.8s',
					} as any
				}
			/>
			<img
				src='/stickers/cats.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[80px] opacity-75 sticker-wiggle z-0 pointer-events-none'
				style={
					{
						left: '8%',
						bottom: '42%',
						'--rotate-start': '-7deg',
						'--duration': '6.5s',
						'--delay': '2.5s',
					} as any
				}
			/>
			<img
				src='/stickers/heartletter.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[72px] opacity-75 sticker-float z-0 pointer-events-none'
				style={
					{
						right: '28%',
						top: '8%',
						'--rotate-start': '11deg',
						'--duration': '5.9s',
						'--delay': '1s',
					} as any
				}
			/>
			<img
				src='/stickers/miffy.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[68px] opacity-75 sticker-wiggle z-0 pointer-events-none'
				style={
					{
						left: '42%',
						bottom: '5%',
						'--rotate-start': '-4deg',
						'--duration': '6.4s',
						'--delay': '0.9s',
					} as any
				}
			/>
			<img
				src='/stickers/jiji.png'
				alt=''
				className='absolute max-w-[44px] md:max-w-[74px] opacity-75 sticker-float z-0 pointer-events-none'
				style={
					{
						right: '42%',
						bottom: '28%',
						'--rotate-start': '8deg',
						'--duration': '5.7s',
						'--delay': '2.8s',
					} as any
				}
			/>

			{/* Main Content */}
			<div className='flex-1 flex flex-col items-center justify-center w-full min-h-screen p-4 gap-6 relative z-10 bg-transparent'>
				{/* Instructional Text */}
				{/* {!showAlert && !answered && ( */}
				<div className='text-center mb-4 animate-fade-in'>
					<p className='reenie-beanie-regular text-5xl md:text-9xl tracking-wide mb-2'>
						Decorate your board!
					</p>
					<p className='reenie-beanie-regular text-2xl md:text-4xl font-bold'>
						Drag stickers and move polaroids to create your
						scrapbook
					</p>
				</div>
				{/*  )} */}

				{/* Alert Dialog - Positioned above corkboard */}
				{showAlert && !answered && (
					<div className='mb-4 animate-scale-in flex justify-center'>
						<div className='bg-[#f5f0e8] border-2 md:border-4 border-[#a8a8a8] rounded-sm shadow-2xl w-[200px] md:w-[260px]'>
							{/* Alert Header */}
							<div className='text-center py-1 md:py-2 px-2 md:px-3 border-b border-b-2 border-[#a8a8a8]'>
								<h2 className='text-base md:text-xl font-mono tracking-widest text-[#f88094]'>
									Alert!
								</h2>
							</div>

							{/* Inner Content Box */}
							<div className='bg-white border border-2 border-[#a8a8a8] rounded-sm p-2 md:p-3 m-1 md:m-2'>
								{/* Letter Image */}
								<div className='flex justify-center mb-2 md:mb-3'>
									<img
										src='/images/letter.png'
										alt='Letter'
										className='w-28 h-28 md:w-36 md:h-36 object-cover animate-float'
										draggable={false}
									/>
								</div>

								{/* Question Text */}
								<p className='text-center text-xs md:text-sm font-mono tracking-wide text-[#999898] mb-2 md:mb-3'>
									will you be my valentine?
								</p>

								{/* Buttons */}
								<div className='flex flex-row gap-1 md:gap-2 items-center justify-center w-full'>
									{/* YES Button */}
									<button
										ref={yesButtonRef as any}
										onClick={handleYesClick}
										style={{
											transform: `scale(${yesScale})`,
										}}
										className='scrapbook-button px-2 py-1 md:px-4 md:py-2 bg-[#f5f0e8] text-xs md:text-sm font-mono tracking-widest hover:bg-[#ebe6de] transition-all duration-200 border border-2 border-[#d8d8d8] rounded-sm shadow-md hover:shadow-lg'
									>
										YES
									</button>

									{/* NO Button */}
									{isMobile ? (
										<button
											ref={noButtonRef as any}
											onClick={handleNoClick}
											className='scrapbook-button px-2 py-1 md:px-4 md:py-2 bg-[#ffc0cb] text-xs md:text-sm font-mono tracking-widest hover:bg-[#ffb0bb] transition-all duration-200 border border-2 border-[#ffb0c0] rounded-sm shadow-md hover:shadow-lg'
										>
											NO
										</button>
									) : (
										<button
											ref={noButtonRef as any}
											onClick={handleNoClick}
											style={{
												position: 'relative',
												transform: `translate(${noButtonX}px, ${noButtonY}px)`,
											}}
											className='scrapbook-button px-2 py-1 md:px-4 md:py-2 bg-[#ffc0cb] text-xs md:text-sm font-mono tracking-widest hover:bg-[#ffb0bb] transition-all duration-200 border border-2 border-[#ffb0c0] rounded-sm shadow-md hover:shadow-lg'
										>
											NO
										</button>
									)}
								</div>
							</div>
						</div>
					</div>
				)}

				{/* Scrapbook Paper */}
				{/* Outer corkboard background */}
				<div
					className='w-full max-w-4xl flex items-center justify-center'
					style={{
						backgroundImage: `url('/bg/corkboard.png')`,
						backgroundSize: 'contain',
						backgroundPosition: 'center',
						backgroundRepeat: 'no-repeat',
						padding: '24px',
					}}
				>
					{/* Inner board area (smaller than corkboard) - this is the interactive surface */}
					<div
						ref={imagesContainerRef}
						className={`relative w-full max-w-3xl md:max-w-3xl cursor-grab active:cursor-grabbing rounded-lg overflow-x-hidden bg-transparent ${
							boardMinHeight != null
								? 'overflow-y-auto'
								: 'overflow-hidden'
						}`}
						style={{
							boxSizing: 'border-box',
							aspectRatio:
								boardMinHeight == null ? '4/3' : undefined,
							minHeight: boardMinHeight ?? undefined,
						}}
					>
						{/* Polaroid Images */}
						{images.map((image) => (
							<div
								key={image.id}
								onMouseDown={(e) =>
									handleImageMouseDown(e, image.id)
								}
								onPointerDown={(e) =>
									handleImageMouseDown(e, image.id)
								}
								style={{
									transform: `translate(${image.x}px, ${image.y}px) rotate(${image.rotation}deg) scale(${image.scale})`,
									position: 'absolute',
									cursor:
										draggedImageId === image.id
											? 'grabbing'
											: 'grab',
								}}
								className='select-none relative'
							>
								{/* Accessory (clip/pin/bow) */}
								{image.accessory &&
									!image.accessory.isFalling && (
										<img
											src={image.accessory.src}
											alt='Accessory'
											className={`absolute -top-2 md:-top-3 left-1/2 -translate-x-1/2 w-6 md:w-10 h-6 md:h-10 object-contain pointer-events-none z-10 ${
												image.accessory.isAppearing
													? 'accessory-appear'
													: ''
											}`}
											draggable={false}
										/>
									)}

								{/* Falling accessory */}
								{image.accessory &&
									image.accessory.isFalling && (
										<img
											src={image.accessory.src}
											alt='Falling Accessory'
											className='absolute -top-2 md:-top-3 left-1/2 -translate-x-1/2 w-6 md:w-10 h-6 md:h-10 object-contain pointer-events-none z-10 accessory-fall'
											draggable={false}
										/>
									)}

								<div className='w-16 md:w-40 bg-white rounded-sm shadow-lg hover:shadow-xl transition-shadow p-0.5 md:p-2 relative'>
									<div className='w-full h-18 md:h-32 overflow-hidden'>
										<img
											src={image.src}
											alt={`Memory ${image.id}`}
											className='w-full h-full object-cover'
											draggable={false}
										/>
									</div>
									<div className='mt-0.5 md:mt-2 px-1 md:px-2 text-center'>
										<p className='text-[8px] md:text-xs text-gray-400 font-semibold'>
											{image.emoji ?? '❤️'}
										</p>
									</div>
								</div>
							</div>
						))}

						{/* Placed Stickers */}
						{stickers.map((sticker) => (
							<div
								key={sticker.id}
								onMouseDown={(e) =>
									handlePlacedStickerMouseDown(e, sticker.id)
								}
								onPointerDown={(e) =>
									handlePlacedStickerMouseDown(e, sticker.id)
								}
								style={{
									transform: `translate(${sticker.x}px, ${sticker.y}px) rotate(${sticker.rotation}deg) scale(${sticker.scale})`,
									position: 'absolute',
									cursor:
										draggedStickerId === sticker.id
											? 'grabbing'
											: 'grab',
									touchAction: 'none',
								}}
								className='select-none'
							>
								<img
									src={sticker.src}
									alt='Sticker'
									className='w-20 h-20 md:w-28 md:h-28 object-contain'
									draggable={false}
								/>
							</div>
						))}
					</div>
				</div>
			</div>

			{/* Desktop Sticker Panel - Scrapbook Style */}
			<div
				className='hidden md:flex flex-col gap-3 p-4 bg-amber-50 rounded-lg shadow-2xl min-w-[140px] max-h-[500px] overflow-y-auto absolute right-4 top-1/2 -translate-y-1/2 z-20 border-4 border-white'
				style={{
					fontFamily: 'Caveat, cursive',
					backgroundImage:
						'repeating-linear-gradient(0deg, transparent, transparent 30px, rgba(200,200,200,0.1) 30px, rgba(200,200,200,0.1) 31px)',
				}}
			>
				<p className='reenie-beanie-regular text-lg font-bold text-rose-600 text-center transform -rotate-1'>
					Stickers!
				</p>
				<div className='border-t-2 border-dashed border-rose-300 pt-2' />
				{placeholderStickers.map((stickerOption, index) => (
					<div
						key={stickerOption.id}
						onMouseDown={(e) =>
							handleStickerMouseDown(e, stickerOption.src)
						}
						onPointerDown={(e) =>
							handleStickerMouseDown(e, stickerOption.src)
						}
						className='cursor-grab hover:scale-110 transition-transform active:cursor-grabbing relative'
						style={{
							transform: `rotate(${index % 2 === 0 ? -2 : 2}deg)`,
						}}
						title='Drag to paper'
					>
						<img
							src={stickerOption.src}
							alt='Sticker'
							className='w-full h-20 object-contain'
							draggable={false}
						/>
					</div>
				))}
			</div>

			{/* Mobile Sticker Drawer - Scrapbook Style */}
			{isMobile && (
				<div
					className='fixed bottom-0 left-0 right-0 bg-amber-50 backdrop-blur rounded-t-3xl shadow-2xl p-3 border-t-4 border-white max-h-40 overflow-y-auto z-20'
					style={{
						backgroundImage:
							'repeating-linear-gradient(0deg, transparent, transparent 30px, rgba(200,200,200,0.1) 30px, rgba(200,200,200,0.1) 31px)',
					}}
				>
					<div className='flex gap-2 overflow-x-auto pb-2'>
						<p className='reenie-beanie-regular text-sm font-bold text-rose-600 whitespace-nowrap flex items-center'>
							Tap sticker!
						</p>
						{placeholderStickers.map((stickerOption, index) => (
							<div
								key={stickerOption.id}
								onMouseDown={(e) =>
									handleStickerMouseDown(e, stickerOption.src)
								}
								onPointerDown={(e) =>
									handleStickerMouseDown(e, stickerOption.src)
								}
								className='cursor-grab hover:scale-110 transition-transform active:cursor-grabbing flex-shrink-0'
								style={{
									transform: `rotate(${index % 2 === 0 ? -3 : 3}deg)`,
								}}
							>
								<img
									src={stickerOption.src}
									alt='Sticker'
									className='w-16 h-16 object-cover'
									draggable={false}
								/>
							</div>
						))}
					</div>
				</div>
			)}
		</div>
	);
}
