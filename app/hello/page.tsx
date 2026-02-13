'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface Heart {
	id: number;
	x: number;
	y: number;
	vx: number;
	vy: number;
	opacity: number;
	scale: number;
}

const FloatingHearts = ({ hearts }: { hearts: Heart[] }) => (
	<div className='fixed inset-0 pointer-events-none z-50'>
		{hearts.map((heart) => (
			<div
				key={heart.id}
				style={{
					position: 'fixed',
					left: `${heart.x}px`,
					top: `${heart.y}px`,
					opacity: heart.opacity,
					transform: `translate(-50%, -50%) scale(${heart.scale})`,
					transition: 'all 0.05s linear',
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

export default function HelloPage() {
	const [uploadedImages, setUploadedImages] = useState<string[]>([]);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const router = useRouter();
	const [hasDefaults, setHasDefaults] = useState(false);
	const [hearts, setHearts] = useState<Heart[]>([]);
	const heartIdRef = useRef(0);
	const catRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const savedImages = localStorage.getItem('valentineImages');
		if (savedImages) {
			try {
				const parsed: string[] = JSON.parse(savedImages);
				// Only treat data URLs (user uploads) as "uploadedImages" so remote defaults don't show here
				const userImages = parsed.filter(
					(src) => typeof src === 'string' && src.startsWith('data:'),
				);
				if (userImages.length > 0) setUploadedImages(userImages);
			} catch (e) {
				console.error('Failed to parse savedImages', e);
			}
		}
	}, []);

	useEffect(() => {
		const defaults = localStorage.getItem('valentineDefaults');
		setHasDefaults(Boolean(defaults));
	}, []);

	const createHeart = useCallback((x: number, y: number) => {
		const newHeart: Heart = {
			id: heartIdRef.current++,
			x,
			y,
			vx: (Math.random() - 0.5) * 0.8,
			vy: Math.random() * 0.8 + 0.3,
			opacity: 1,
			scale: 0.8 + Math.random() * 0.6,
		};
		setHearts((prev) => [...prev, newHeart]);
	}, []);

	// Heart animation loop (same physics as valentine page)
	useEffect(() => {
		const interval = setInterval(() => {
			setHearts((prev) =>
				prev
					.map((heart) => ({
						...heart,
						y: heart.y - heart.vy,
						x: heart.x + heart.vx,
						vy: heart.vy + 0.03,
						opacity: heart.opacity - 0.012,
						scale: heart.scale + 0.004,
					}))
					.filter((h) => h.opacity > 0),
			);
		}, 50);
		return () => clearInterval(interval);
	}, []);

	// Spawn hearts from the cat periodically
	useEffect(() => {
		const interval = setInterval(() => {
			if (!catRef.current) return;
			const rect = catRef.current.getBoundingClientRect();
			const cx = rect.left + rect.width / 2;
			const cy = rect.top + rect.height / 2;
			// Slight random offset so they don't all spawn at exact center
			const x = cx + (Math.random() - 0.5) * 24;
			const y = cy + (Math.random() - 0.5) * 24;
			createHeart(x, y);
		}, 350);
		return () => clearInterval(interval);
	}, [createHeart]);

	const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
		const files = e.target.files;
		if (!files) return;

		Array.from(files).forEach((file) => {
			const reader = new FileReader();
			reader.onload = (event) => {
				if (event.target?.result) {
					const newImages = [
						...uploadedImages,
						event.target.result as string,
					];
					setUploadedImages(newImages);
					localStorage.setItem(
						'valentineImages',
						JSON.stringify(newImages),
					);
				}
			};
			reader.readAsDataURL(file);
		});
	};

	const handleRemoveImage = (index: number) => {
		const newImages = [...uploadedImages];
		newImages.splice(index, 1);
		setUploadedImages(newImages);

		if (newImages.length > 0) {
			localStorage.setItem('valentineImages', JSON.stringify(newImages));
		} else {
			localStorage.removeItem('valentineImages');
		}
	};

	const handleContinue = () => {
		localStorage.setItem('hasSeenIntro', 'true');
		router.push('/will-you-be-my-valentine');
	};

	const handleUseDefaults = () => {
		const defaultImages = [
			'/images/0701286_0005.JPG',
			'/images/0701286_0009.JPG',
			'/images/CIMG3523.JPG',
			'/images/CNV00009.JPG',
			'/images/DSC00612.JPG',
			'/images/DSC00718.JPG',
			'/images/DSC00795.JPG',
			'/images/DSC00866.JPG',
			'/images/IMG_6006.JPG',
			'/images/IMG_9208.JPG',
			'/images/IMG_9214.JPG',
		];
		localStorage.setItem(
			'valentineDefaults',
			JSON.stringify(defaultImages),
		);
		localStorage.setItem('hasSeenIntro', 'true');
		router.push('/will-you-be-my-valentine');
	};

	return (
		<div
			className='min-h-screen flex items-center justify-center p-4 relative overflow-hidden'
			style={{
				backgroundImage: `url('/bg/paper.jpg')`,
				backgroundSize: 'cover',
				backgroundPosition: 'center',
				backgroundRepeat: 'no-repeat',
				backgroundBlendMode: 'normal',
				filter: 'brightness(0.97) saturate(0.95)',
			}}
		>
			{/* Decorative sticker elements - scattered across entire page */}
			<img
				src='/stickers/flower.png'
				alt=''
				className='absolute max-w-[80px] opacity-60 sticker-float z-0'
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
				className='absolute max-w-[90px] opacity-60 sticker-wiggle z-0'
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
				className='absolute max-w-[72px] opacity-60 sticker-float z-0'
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
				className='absolute max-w-[88px] opacity-60 sticker-wiggle z-0'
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
				className='absolute max-w-[70px] opacity-60 sticker-float z-0'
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
				className='absolute max-w-[78px] opacity-60 sticker-wiggle z-0'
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
				className='absolute max-w-[82px] opacity-60 sticker-float z-0'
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
				className='absolute max-w-[68px] opacity-60 sticker-wiggle z-0'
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
				className='absolute max-w-[62px] opacity-60 sticker-float z-0'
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
				className='absolute max-w-[72px] opacity-60 sticker-wiggle z-0'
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
				className='absolute max-w-[60px] opacity-60 sticker-float z-0'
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
				className='absolute max-w-[64px] opacity-60 sticker-wiggle z-0'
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
				className='absolute max-w-[72px] opacity-60 sticker-float z-0'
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
				className='absolute max-w-[70px] opacity-60 sticker-wiggle z-0'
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
				className='absolute max-w-[72px] opacity-60 sticker-float z-0'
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

			{/* Additional stickers to fill the page */}
			<img
				src='/stickers/apple.png'
				alt=''
				className='absolute max-w-[76px] opacity-60 sticker-float z-0'
				style={
					{
						left: '15%',
						top: '30%',
						'--rotate-start': '-10deg',
						'--duration': '6s',
						'--delay': '0.8s',
					} as any
				}
			/>
			<img
				src='/stickers/note.png'
				alt=''
				className='absolute max-w-[64px] opacity-60 sticker-wiggle z-0'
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
				className='absolute max-w-[70px] opacity-60 sticker-float z-0'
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
				className='absolute max-w-[60px] opacity-60 sticker-wiggle z-0'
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
				className='absolute max-w-[68px] opacity-60 sticker-float z-0'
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
				className='absolute max-w-[76px] opacity-60 sticker-wiggle z-0'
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
				className='absolute max-w-[72px] opacity-60 sticker-float z-0'
				style={
					{
						right: '10%',
						top: '24%',
						'--rotate-start': '-12deg',
						'--duration': '5.8s',
						'--delay': '2.2s',
					} as any
				}
			/>
			<img
				src='/stickers/camera.png'
				alt=''
				className='absolute max-w-[66px] opacity-60 sticker-wiggle z-0'
				style={
					{
						left: '20%',
						top: '6%',
						'--rotate-start': '5deg',
						'--duration': '6.3s',
						'--delay': '0.4s',
					} as any
				}
			/>
			<img
				src='/stickers/heartletter.png'
				alt=''
				className='absolute max-w-[68px] opacity-60 sticker-float z-0'
				style={
					{
						right: '26%',
						top: '6%',
						'--rotate-start': '11deg',
						'--duration': '5.9s',
						'--delay': '1s',
					} as any
				}
			/>
			<img
				src='/stickers/jiji.png'
				alt=''
				className='absolute max-w-[70px] opacity-60 sticker-wiggle z-0'
				style={
					{
						right: '38%',
						bottom: '30%',
						'--rotate-start': '8deg',
						'--duration': '5.7s',
						'--delay': '2.8s',
					} as any
				}
			/>
			<img
				src='/stickers/heartbutter.png'
				alt=''
				className='absolute max-w-[74px] opacity-60 sticker-float z-0'
				style={
					{
						left: '6%',
						bottom: '48%',
						'--rotate-start': '-9deg',
						'--duration': '6.1s',
						'--delay': '1.3s',
					} as any
				}
			/>
			<img
				src='/stickers/miffybread.png'
				alt=''
				className='absolute max-w-[64px] opacity-60 sticker-wiggle z-0'
				style={
					{
						left: '48%',
						bottom: '4%',
						'--rotate-start': '-4deg',
						'--duration': '6.4s',
						'--delay': '0.9s',
					} as any
				}
			/>
			<img
				src='/stickers/crayons.png'
				alt=''
				className='absolute max-w-[72px] opacity-60 sticker-float z-0'
				style={
					{
						right: '6%',
						bottom: '38%',
						'--rotate-start': '9deg',
						'--duration': '5.6s',
						'--delay': '1.8s',
					} as any
				}
			/>
			<img
				src='/stickers/heartlock.png'
				alt=''
				className='absolute max-w-[70px] opacity-60 sticker-wiggle z-0'
				style={
					{
						left: '35%',
						top: '55%',
						'--rotate-start': '7deg',
						'--duration': '6.2s',
						'--delay': '2.4s',
					} as any
				}
			/>
			<img
				src='/stickers/finn.png'
				alt=''
				className='absolute max-w-[68px] opacity-60 sticker-float z-0'
				style={
					{
						right: '14%',
						bottom: '12%',
						'--rotate-start': '-5deg',
						'--duration': '5.5s',
						'--delay': '0.7s',
					} as any
				}
			/>

			<FloatingHearts hearts={hearts} />
			<style>{`
				@keyframes cat-float {
					0%, 100% { transform: translateY(0) rotate(-2deg); }
					50% { transform: translateY(-12px) rotate(2deg); }
				}
				.cat-float {
					animation: cat-float 4s ease-in-out infinite;
				}
			`}</style>
			<div className='max-w-3xl w-full text-center space-y-8 relative z-10'>
				{/* Cat with flowers at top of page - floats with hearts */}
				<div
					ref={catRef}
					className='flex justify-center cat-float h-48 md:h-72'
				>
					<img
						src='/memes/catholdingflower.png'
						alt=''
						className=''
					/>
				</div>
				{/* Title with handwritten style */}
				<h1
					className='reenie-beanie-regular text-5xl md:text-6xl font-bold text-rose-600 transform -rotate-1'
					style={{
						textShadow: '2px 2px 0px rgba(0,0,0,0.05)',
					}}
				>
					hi pookie, it's that time of year...
				</h1>

				{/* Upload Section - Window Style */}
				<div className='w-full max-w-2xl mx-auto bg-[#d8b5e8] border-4 border-[#6b4d7a] rounded-lg shadow-[8px_8px_0px_rgba(0,0,0,0.3)] relative'>
					{/* Title Bar */}
					<div className='bg-[#d8b5e8] border-b-4 border-[#6b4d7a] rounded-t-md p-3 flex items-center gap-2'>
						{/* Window Buttons */}
						<div className='flex gap-2'>
							<div className='w-4 h-4 rounded-full bg-[#ff6b6b] border-2 border-[#cc5555]'></div>
							<div className='w-4 h-4 rounded-full bg-[#f9e65c] border-2 border-[#c7b749]'></div>
							<div className='w-4 h-4 rounded-full bg-[#5cdb5c] border-2 border-[#49af49]'></div>
						</div>
						{/* Upload Photos Title */}
						<h2 className='text-sm md:text-3xl font-mono tracking-widest text-[#2d1f3d] flex-1 text-center -ml-8 md:-ml-16'>
							UPLOAD PHOTOS
						</h2>
					</div>

					{/* Inner Content Area */}
					<div className='bg-[#fffbea] p-6 md:p-8 rounded-b-md'>
						{/* Camera Icon */}
						<div className='flex justify-center mb-6'>
							<div
								className='cursor-pointer hover:scale-105 transition-transform'
								onClick={() => fileInputRef.current?.click()}
							>
								<svg
									width='100'
									height='80'
									viewBox='0 0 100 80'
									className='drop-shadow-lg'
								>
									<rect
										x='10'
										y='20'
										width='80'
										height='50'
										rx='6'
										fill='#ffc0cb'
										stroke='#d8a0b0'
										strokeWidth='3'
									/>
									<rect
										x='35'
										y='10'
										width='30'
										height='15'
										rx='4'
										fill='#ffc0cb'
										stroke='#d8a0b0'
										strokeWidth='3'
									/>
									<circle
										cx='50'
										cy='45'
										r='15'
										fill='white'
										stroke='#d8a0b0'
										strokeWidth='3'
									/>
									<circle
										cx='50'
										cy='45'
										r='10'
										fill='#d8a0b0'
									/>
									<circle
										cx='75'
										cy='30'
										r='4'
										fill='white'
									/>
								</svg>
							</div>
						</div>

						<input
							ref={fileInputRef}
							type='file'
							accept='image/*'
							multiple
							onChange={handleImageUpload}
							className='hidden'
						/>

						{/* Upload Message */}
						<p className='text-center text-xl md:text-2xl font-mono tracking-wide text-[#6b6b6b] mb-6'>
							add some of your own favourite memories? or use
							maz's favourites?
						</p>
						<p className='text-center text-sm font-mono tracking-wide text-[#6b6b6b] mb-6'>
							you can upload up to 10 photos by clicking the
							camera icon, then pressing 'upload'.
						</p>

						{uploadedImages.length > 0 && (
							<div className='mb-6'>
								<p className='text-center text-lg font-mono text-[#d8a0b0] mb-4'>
									{uploadedImages.length} photo
									{uploadedImages.length !== 1
										? 's'
										: ''}{' '}
									uploaded!
								</p>
								<div className='flex flex-wrap gap-3 justify-center'>
									{uploadedImages.map((img, idx) => (
										<div
											key={idx}
											className='relative bg-white p-2 shadow-[4px_4px_0px_rgba(0,0,0,0.2)] border-3 border-[#d8d8d8]'
										>
											<button
												onClick={() =>
													handleRemoveImage(idx)
												}
												aria-label={`Remove photo ${idx + 1}`}
												className='absolute -top-2 -right-2 w-7 h-7 bg-[#ff6b6b] text-white rounded-sm flex items-center justify-center text-xs font-mono font-bold hover:bg-[#ff5555] transition shadow-md'
											>
												X
											</button>

											<img
												src={img}
												alt={`Upload ${idx + 1}`}
												className='w-20 h-20 object-cover'
											/>
										</div>
									))}
								</div>
							</div>
						)}

						{/* Action Buttons */}
						<div className='flex flex-col sm:flex-row gap-4 justify-center'>
							<button
								onClick={() =>
									(uploadedImages.length > 0 ||
										hasDefaults) &&
									handleContinue()
								}
								disabled={
									!(uploadedImages.length > 0 || hasDefaults)
								}
								className='px-8 py-4 bg-[#ffc0cb] text-[#2d1f3d] text-xl font-mono tracking-widest font-bold hover:bg-[#ffb0bb] transition-all duration-200 border-3 border-[#d8a0b0] rounded-md shadow-[4px_4px_0px_rgba(0,0,0,0.2)] hover:shadow-[6px_6px_0px_rgba(0,0,0,0.2)] hover:translate-x-[-2px] hover:translate-y-[-2px] disabled:opacity-50 disabled:cursor-not-allowed active:shadow-[2px_2px_0px_rgba(0,0,0,0.2)] active:translate-x-[2px] active:translate-y-[2px]'
							>
								UPLOAD
							</button>

							<button
								onClick={handleUseDefaults}
								className='px-8 py-4 bg-[#fff9d4] text-[#2d1f3d] text-xl font-mono tracking-widest font-bold hover:bg-[#fff5c0] transition-all duration-200 border-3 border-[#d8ca8e] rounded-md shadow-[4px_4px_0px_rgba(0,0,0,0.2)] hover:shadow-[6px_6px_0px_rgba(0,0,0,0.2)] hover:translate-x-[-2px] hover:translate-y-[-2px] active:shadow-[2px_2px_0px_rgba(0,0,0,0.2)] active:translate-x-[2px] active:translate-y-[2px]'
							>
								LET'S GO!
							</button>
						</div>
					</div>
				</div>

				<style jsx global>{`
					@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&display=swap');
				`}</style>
			</div>
		</div>
	);
}
