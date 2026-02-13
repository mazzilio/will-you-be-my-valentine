'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	type CarouselApi,
} from '@/components/ui/carousel';

const MOBILE_BREAKPOINT = 1024;

// Carousel: memes from public/memes
const CAROUSEL_IMAGES = [
	'/memes/catmeme.jpeg',
	'/memes/eva.jpeg',
	'/memes/meow.png',
	'/memes/nic1.jpeg',
	'/memes/niccage.webp',
	'/memes/office.jpg',
	'/memes/olaf.jpeg',
	'/memes/toystory.jpg',
];

const PRESET_MESSAGES = [
	'ur beautiful <3',
	'i love you',
	'shut the fuck up',
	'you mean the world to me',
	'ily bestie',
];

const stickerStyles = [
	{
		src: '/stickers/flower.png',
		className:
			'absolute max-w-[84px] opacity-70 sticker-float z-0 pointer-events-none',
		style: {
			top: '5%',
			left: '3%',
			'--rotate-start': '12deg',
			'--duration': '6s',
			'--delay': '0s',
		} as React.CSSProperties,
	},
	{
		src: '/stickers/cats.png',
		className:
			'absolute max-w-[96px] opacity-70 sticker-wiggle z-0 pointer-events-none',
		style: {
			top: '12%',
			right: '5%',
			'--rotate-start': '-6deg',
			'--duration': '5s',
			'--delay': '1s',
		} as React.CSSProperties,
	},
	{
		src: '/stickers/star.png',
		className:
			'absolute max-w-[76px] opacity-70 sticker-float z-0 pointer-events-none',
		style: {
			bottom: '15%',
			left: '8%',
			'--rotate-start': '-12deg',
			'--duration': '7s',
			'--delay': '2s',
		} as React.CSSProperties,
	},
	{
		src: '/stickers/flower1.png',
		className:
			'absolute max-w-[92px] opacity-70 sticker-wiggle z-0 pointer-events-none',
		style: {
			bottom: '8%',
			right: '4%',
			'--rotate-start': '6deg',
			'--duration': '6.5s',
			'--delay': '0.5s',
		} as React.CSSProperties,
	},
	{
		src: '/stickers/cherry.png',
		className:
			'absolute max-w-[78px] opacity-70 sticker-float z-0 pointer-events-none',
		style: {
			top: '48%',
			left: '2%',
			'--rotate-start': '-3deg',
			'--duration': '5.5s',
			'--delay': '1.5s',
		} as React.CSSProperties,
	},
	{
		src: '/stickers/strawberry.png',
		className:
			'absolute max-w-[86px] opacity-70 sticker-wiggle z-0 pointer-events-none',
		style: {
			top: '25%',
			right: '12%',
			'--rotate-start': '12deg',
			'--duration': '6s',
			'--delay': '2.5s',
		} as React.CSSProperties,
	},
	{
		src: '/stickers/miffy.png',
		className:
			'absolute max-w-[88px] opacity-70 sticker-float z-0 pointer-events-none',
		style: {
			bottom: '32%',
			right: '3%',
			'--rotate-start': '-6deg',
			'--duration': '7s',
			'--delay': '1s',
		} as React.CSSProperties,
	},
	{
		src: '/stickers/star1.png',
		className:
			'absolute max-w-[74px] opacity-70 sticker-wiggle z-0 pointer-events-none',
		style: {
			top: '65%',
			left: '6%',
			'--rotate-start': '25deg',
			'--duration': '5s',
			'--delay': '0s',
		} as React.CSSProperties,
	},
	{
		src: '/stickers/twig.png',
		className:
			'absolute max-w-[70px] opacity-70 sticker-float z-0 pointer-events-none',
		style: {
			top: '38%',
			right: '18%',
			'--rotate-start': '-15deg',
			'--duration': '6.5s',
			'--delay': '3s',
		} as React.CSSProperties,
	},
	{
		src: '/stickers/star1.png',
		className:
			'absolute max-w-[80px] opacity-70 sticker-wiggle z-0 pointer-events-none',
		style: {
			bottom: '42%',
			left: '15%',
			'--rotate-start': '8deg',
			'--duration': '6s',
			'--delay': '2s',
		} as React.CSSProperties,
	},
	{
		src: '/stickers/star.png',
		className:
			'absolute max-w-[72px] opacity-70 sticker-float z-0 pointer-events-none',
		style: {
			top: '78%',
			right: '22%',
			'--rotate-start': '-25deg',
			'--duration': '7s',
			'--delay': '0.5s',
		} as React.CSSProperties,
	},
	{
		src: '/stickers/flower.png',
		className:
			'absolute max-w-[80px] opacity-70 sticker-float z-0 pointer-events-none',
		style: {
			top: '90%',
			left: '45%',
			'--rotate-start': '-18deg',
			'--duration': '6s',
			'--delay': '2.5s',
		} as React.CSSProperties,
	},
	{
		src: '/stickers/apple.png',
		className:
			'absolute max-w-[84px] opacity-75 sticker-float z-0 pointer-events-none',
		style: {
			left: '12%',
			top: '28%',
			'--rotate-start': '-10deg',
			'--duration': '6s',
			'--delay': '0.8s',
		} as React.CSSProperties,
	},
	{
		src: '/stickers/note.png',
		className:
			'absolute max-w-[72px] opacity-75 sticker-wiggle z-0 pointer-events-none',
		style: {
			right: '18%',
			top: '40%',
			'--rotate-start': '8deg',
			'--duration': '5.5s',
			'--delay': '1.2s',
		} as React.CSSProperties,
	},
	{
		src: '/stickers/heart.png',
		className:
			'absolute max-w-[76px] opacity-75 sticker-float z-0 pointer-events-none',
		style: {
			right: '12%',
			top: '22%',
			'--rotate-start': '-12deg',
			'--duration': '5.8s',
			'--delay': '2.2s',
		} as React.CSSProperties,
	},
	{
		src: '/stickers/heartletter.png',
		className:
			'absolute max-w-[72px] opacity-75 sticker-float z-0 pointer-events-none',
		style: {
			right: '28%',
			top: '8%',
			'--rotate-start': '11deg',
			'--duration': '5.9s',
			'--delay': '1s',
		} as React.CSSProperties,
	},
	{
		src: '/stickers/jiji.png',
		className:
			'absolute max-w-[74px] opacity-75 sticker-float z-0 pointer-events-none',
		style: {
			right: '42%',
			bottom: '28%',
			'--rotate-start': '8deg',
			'--duration': '5.7s',
			'--delay': '2.8s',
		} as React.CSSProperties,
	},
];

export default function WoohooPage() {
	const [message, setMessage] = useState('');
	const [sending, setSending] = useState(false);
	const [carouselApi, setCarouselApi] = useState<CarouselApi | null>(null);
	const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null);

	// Auto-advance carousel every 4.5s
	useEffect(() => {
		if (!carouselApi) return;
		autoPlayRef.current = setInterval(() => {
			carouselApi.scrollNext();
		}, 4500);
		return () => {
			if (autoPlayRef.current) clearInterval(autoPlayRef.current);
		};
	}, [carouselApi]);

	const handlePreset = useCallback((text: string) => {
		setMessage((prev) => (prev ? `${prev} ${text}` : text));
	}, []);

	const openMailtoFallback = useCallback((text: string) => {
		const subject = encodeURIComponent("Valentine's message");
		const body = encodeURIComponent(text);
		window.location.href = `mailto:mariam@mariam-hussein.dev?subject=${subject}&body=${body}`;
	}, []);

	const handleSendToMariam = useCallback(async () => {
		const text = message.trim() || "You're the best! <3";
		setSending(true);
		try {
			const res = await fetch('/api/send-valentine', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ message: text }),
			});
			const data = await res.json().catch(() => ({}));
			if (res.ok) {
				toast.success('Sent! Mariam will get your message.');
				setMessage('');
			} else if (res.status === 503 && data.fallback === 'mailto') {
				toast.info('Opening your email app to send...');
				openMailtoFallback(text);
			} else {
				toast.error("Couldn't send. Opening your email app instead.");
				openMailtoFallback(text);
			}
		} catch {
			toast.error("Couldn't send. Opening your email app instead.");
			openMailtoFallback(text);
		} finally {
			setSending(false);
		}
	}, [message, openMailtoFallback]);

	return (
		<div
			className='min-h-screen relative overflow-x-hidden'
			style={{
				backgroundImage: `linear-gradient(rgba(255,255,255,0.55), rgba(255,255,255,0.55)), url('/bg/paper2.jpg')`,
				backgroundSize: 'cover',
				backgroundPosition: 'center',
				backgroundRepeat: 'no-repeat',
				backgroundBlendMode: 'normal',
				filter: 'brightness(0.98) saturate(0.95)',
			}}
		>
			<style>{`
        @import url('https://fonts.googleapis.com/css2?family=Reenie+Beanie&family=Special+Elite&display=swap');
        .typewriter { font-family: 'Special Elite', cursive; }
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .slide-in { animation: slideIn 0.8s ease-out forwards; }
      `}</style>

			{/* Floating stickers */}
			{stickerStyles.map((s, i) => (
				<img
					key={`${s.src}-${i}`}
					src={s.src}
					alt=''
					className={s.className}
					style={s.style}
				/>
			))}

			{/* Main content */}
			<div className='relative z-10 container mx-auto px-4 py-6 sm:py-8 md:py-12 max-w-4xl min-h-screen flex flex-col'>
				{/* Hero - window style matching hello */}
				<section className='mb-8 sm:mb-10 md:mb-14 flex-shrink-0'>
					<div className='w-full max-w-2xl mx-auto bg-[#d8b5e8] border-4 border-[#6b4d7a] rounded-lg shadow-[8px_8px_0px_rgba(0,0,0,0.3)] relative slide-in'>
						<div className='bg-[#d8b5e8] border-b-4 border-[#6b4d7a] rounded-t-md p-3 flex items-center gap-2'>
							<div className='flex gap-2'>
								<div className='w-4 h-4 rounded-full bg-[#ff6b6b] border-2 border-[#cc5555]' />
								<div className='w-4 h-4 rounded-full bg-[#f9e65c] border-2 border-[#c7b749]' />
								<div className='w-4 h-4 rounded-full bg-[#5cdb5c] border-2 border-[#49af49]' />
							</div>
							<h2 className='text-sm md:text-2xl font-mono tracking-widest text-[#2d1f3d] flex-1 text-center -ml-8 md:-ml-12'>
								Happy Valentine's Day!
							</h2>
						</div>
						<div className='bg-[#fffbea] p-6 md:p-8 rounded-b-md text-center'>
							<h1 className='reenie-beanie-regular text-5xl md:text-7xl font-bold text-gray-800 mb-3'>
								there's no one i'd rather be rage baited by
							</h1>
							<p className='typewriter text-xl md:text-2xl text-gray-700'>
								have a big smooch from my cats and fav memes
							</p>
						</div>
					</div>
				</section>

				{/* Carousel */}
				<section className='mb-8 sm:mb-10 md:mb-14 flex-shrink-0'>
					<div className='rounded-xl overflow-hidden shadow-[6px_6px_0px_rgba(0,0,0,0.15)] border-2 border-[#d8a0b0] bg-[#fffbea] p-2 md:p-4 max-w-full'>
						<Carousel
							opts={{ loop: true, align: 'center' }}
							setApi={setCarouselApi}
							className='w-full'
						>
							<CarouselContent className='-ml-2 md:-ml-4'>
								{CAROUSEL_IMAGES.map((src, i) => (
									<CarouselItem
										key={`${src}-${i}`}
										className='pl-2 md:pl-4 basis-full sm:basis-1/2 lg:basis-1/3'
									>
										<div className='rounded-lg overflow-hidden border-2 border-[#e8d8c8] bg-white shadow-sm aspect-square flex items-center justify-center p-2'>
											<img
												src={src}
												alt=''
												className='w-full h-full object-contain'
											/>
										</div>
									</CarouselItem>
								))}
							</CarouselContent>
						</Carousel>
					</div>
				</section>

				{/* Message composer - Notepad / window style */}
				<section className='flex-shrink-0 pb-8 md:pb-12'>
					<div className='w-full max-w-2xl mx-auto bg-[#d8b5e8] border-4 border-[#6b4d7a] rounded-lg shadow-[8px_8px_0px_rgba(0,0,0,0.3)]'>
						<div className='bg-[#d8b5e8] border-b-4 border-[#6b4d7a] rounded-t-md p-3 flex items-center gap-2'>
							<div className='flex gap-2'>
								<div className='w-4 h-4 rounded-full bg-[#ff6b6b] border-2 border-[#cc5555]' />
								<div className='w-4 h-4 rounded-full bg-[#f9e65c] border-2 border-[#c7b749]' />
								<div className='w-4 h-4 rounded-full bg-[#5cdb5c] border-2 border-[#49af49]' />
							</div>
							<h2
								className={`
									text-xs md:text-lg font-mono tracking-widest text-[#2d1f3d] flex-1 text-center
									${/* Use margin utilities so it doesn't go beyond container on mobile */ ''}
									ml-0 mr-0
									${/* keep negative margin for larger screens only */ ''}
									-sm:ml-0 sm:mr-0
									-md:-ml-8 -ml-6
									overflow-hidden text-ellipsis whitespace-nowrap
									max-w-full
								`}
								style={{
									maxWidth: '100%',
									overflow: 'hidden',
									textOverflow: 'ellipsis',
									whiteSpace: 'nowrap',
								}}
							>
								pick a valentines message to send back :)
							</h2>
						</div>
						<div className='bg-[#fffbea] p-4 md:p-6 rounded-b-md'>
							<div className='flex flex-wrap gap-2 mb-3'>
								{PRESET_MESSAGES.map((text) => (
									<button
										key={text}
										type='button'
										onClick={() => handlePreset(text)}
										className='px-3 py-1.5 text-sm font-mono bg-[#ffc0cb] border-2 border-[#d8a0b0] rounded-md shadow-[3px_3px_0px_rgba(0,0,0,0.2)] hover:bg-[#ffb0bb] transition'
									>
										{text}
									</button>
								))}
							</div>
							<textarea
								value={message}
								onChange={(e) => setMessage(e.target.value)}
								placeholder='Type something kind (or silly)...'
								rows={3}
								className='w-full p-3 font-mono text-[#2d1f3d] border-2 border-[#d8a0b0] rounded-md bg-white shadow-inner resize-y mb-4 focus:outline-none focus:ring-2 focus:ring-[#d8b5e8]'
							/>
							<button
								type='button'
								onClick={handleSendToMariam}
								disabled={sending}
								className='px-5 py-2.5 bg-[#ffc0cb] text-[#2d1f3d] font-mono font-bold border-2 border-[#d8a0b0] rounded-md shadow-[4px_4px_0px_rgba(0,0,0,0.2)] hover:shadow-[6px_6px_0px_rgba(0,0,0,0.2)] hover:-translate-x-0.5 hover:-translate-y-0.5 transition disabled:opacity-70 disabled:pointer-events-none'
							>
								{sending ? 'Sending…' : 'Send to Maz'}
							</button>
						</div>
					</div>
				</section>
			</div>
		</div>
	);
}
