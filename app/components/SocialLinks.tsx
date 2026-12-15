const socials = [
	{
		label: "YouTube",
		href: "https://www.youtube.com/@jptech-dev",
		path: "M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z",
	},
	{
		label: "Facebook",
		href: "https://www.facebook.com/people/JP-Technology-Development-LLC/61594469572738/",
		path: "M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z",
	},
];

export function SocialLinks() {
	return (
		<div className="social-links">
			{socials.map((social) => (
				<a
					key={social.label}
					href={social.href}
					target="_blank"
					rel="noreferrer"
					aria-label={`JP Technology Development on ${social.label}`}
				>
					<svg
						aria-hidden="true"
						viewBox="0 0 24 24"
						width="18"
						height="18"
						fill="currentColor"
					>
						<path d={social.path} />
					</svg>
					{social.label}
				</a>
			))}
		</div>
	);
}
