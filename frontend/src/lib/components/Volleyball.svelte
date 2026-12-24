<script lang="ts">
	let { size = 22 }: { size?: number } = $props();
</script>

<span class="ball-loader" aria-hidden="true">
	<span class="ball-trail trail-one"></span>
	<span class="ball-trail trail-two"></span>
	<svg class="vball" width={size} height={size} viewBox="0 0 32 32">
		<defs>
			<radialGradient id="vball-fill" cx="34%" cy="28%" r="78%">
				<stop offset="0%" stop-color="#ffffff" />
				<stop offset="56%" stop-color="#fff1d2" />
				<stop offset="100%" stop-color="#d99a45" />
			</radialGradient>
			<linearGradient id="vball-orange" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0%" stop-color="#ff9a2e" />
				<stop offset="100%" stop-color="#dc4c00" />
			</linearGradient>
			<linearGradient id="vball-blue" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0%" stop-color="#3b82f6" />
				<stop offset="100%" stop-color="#1d3f96" />
			</linearGradient>
			<clipPath id="vball-clip">
				<circle cx="16" cy="16" r="14.2" />
			</clipPath>
		</defs>

		<circle cx="16" cy="16" r="14.2" fill="url(#vball-fill)" stroke="#17141a" stroke-width="1.25" />

		<g clip-path="url(#vball-clip)">
			<path d="M1.5 19.5 C8.4 12.2 20.4 8.2 30.6 9.7 L31 15.5 C21 13.4 10.4 17.2 3.8 24.2 Z" fill="url(#vball-orange)" opacity=".92" />
			<path d="M6.2 27.3 C12.6 21.6 21.2 19.4 30.4 20.3 L29.2 27 C21.4 25.9 14 28.2 9 31.8 Z" fill="url(#vball-blue)" opacity=".82" />
			<path d="M-1 7.4 C6.6 4.3 14.4 4 21.6 5.8 L19.4 9.3 C13 8 6.4 8.6 0.8 11.4 Z" fill="#ffffff" opacity=".48" />
		</g>

		<g transform="translate(16 16) scale(1.42) translate(-12 -12)" fill="none" stroke="#17141a" stroke-width="1.28" stroke-linecap="round" stroke-linejoin="round">
			<path d="M11 7a16 16 20 0 1 10.98 4.362" />
			<path d="M12 12a13 13 0 0 1-8.66 5" />
			<path d="M16.83 13.634a16 16 0 0 1-9.267 7.328" />
			<path d="M20.66 17A13 13 0 0 0 12 12a13 13 0 0 1 0-10" />
			<path d="M8.17 15.366a16 16 0 0 1-1.713-11.69" />
		</g>

		<ellipse cx="11.3" cy="8.8" rx="3.8" ry="2.2" fill="#ffffff" opacity=".36" transform="rotate(-28 11.3 8.8)" />
	</svg>
	<span class="ball-shadow"></span>
</span>

<style>
	.ball-loader {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: calc(var(--ball-size, 22px) * 2.4);
		height: 26px;
		flex: none;
	}

	.vball {
		position: relative;
		z-index: 2;
		display: block;
		animation:
			ball-spin 0.62s linear infinite,
			ball-bounce 0.52s cubic-bezier(0.36, 0, 0.64, 1) infinite alternate;
		filter: drop-shadow(0 3px 8px rgba(255, 106, 0, 0.45));
	}

	.ball-shadow {
		position: absolute;
		left: 50%;
		bottom: -2px;
		width: 20px;
		height: 5px;
		border-radius: 50%;
		background: radial-gradient(ellipse, rgba(0, 0, 0, 0.55), transparent 70%);
		transform: translateX(-50%);
		animation: shadow-pulse 0.52s cubic-bezier(0.36, 0, 0.64, 1) infinite alternate;
	}

	.ball-trail {
		position: absolute;
		left: 50%;
		bottom: 3px;
		width: 5px;
		height: 5px;
		border-radius: 50%;
		background: rgba(255, 122, 26, 0.5);
		pointer-events: none;
	}

	.trail-one {
		margin-left: -14px;
		animation: trail 0.62s ease-in infinite;
	}

	.trail-two {
		margin-left: 10px;
		animation: trail 0.62s 0.22s ease-in infinite;
	}

	@keyframes ball-spin {
		to {
			transform: rotate(360deg);
		}
	}

	@keyframes ball-bounce {
		from {
			translate: 0 -7px;
		}
		to {
			translate: 0 3px;
		}
	}

	@keyframes shadow-pulse {
		from {
			opacity: 0.25;
			scale: 0.65;
		}
		to {
			opacity: 0.8;
			scale: 1;
		}
	}

	@keyframes trail {
		0% {
			opacity: 0;
			transform: translate(-10px, 4px) scale(0.5);
		}
		40% {
			opacity: 0.7;
		}
		100% {
			opacity: 0;
			transform: translate(12px, -8px) scale(0.2);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.vball {
			animation: ball-spin 1.8s linear infinite;
		}
		.ball-shadow,
		.ball-trail {
			animation: none;
			opacity: 0.25;
		}
	}
</style>
