import * as styled from "./css/bindings";

import {
	AnchorHTMLAttributes,
	HTMLAttributes,
	PropsWithChildren,
	SVGAttributes,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useTransition
} from "react";
import { AriaButton } from "./aria/aria-button";
import { cache } from "./cache";
import {
	FigmaIcon,
	GitHubIcon,
	HeartIcon,
	HeroiconsLogomarkIcon,
	HeroiconsLogotextIcon,
	LightningIcon,
	ScaleIcon,
	TwitterIcon
} from "./icon-config";
import { Icon } from "./lib/react/icon";
import { DispatchProgressBarContext } from "./progress-bar";
import { useAuth, useAuthActions } from "./providers/auth";
import { SearchContext, SetSearchContext } from "./providers/state";
import { IconsetValue } from "./types";

function NavItemTitle({ children }: PropsWithChildren) {
	return (
		<>
			<div className="px-$sidebar-1-inset-x flex align-center h-36">
				<styled.TypographyCaps className="[color]-$soft-fill-color">
					{children}
				</styled.TypographyCaps>
			</div>
		</>
	);
}

function NavItem({
	icon,
	children,
	...props
}: PropsWithChildren<
	{
		icon: (_: SVGAttributes<SVGSVGElement>) => JSX.Element;
	} & HTMLAttributes<HTMLDivElement>
>) {
	return (
		<>
			<AriaButton {...props}>
				<div className="px-$sidebar-1-inset-x flex align-center gap-10 h-36 [&:hover,_[role=button][data-active=true]_&]:bg-$gray-color">
					<Icon className="h-20 h-20 [color]-$trim-color" icon={icon} />
					<styled.TypographyCaps className="[color]-$fill-color">
						{children}
					</styled.TypographyCaps>
				</div>
			</AriaButton>
		</>
	);
}

function NavItemLink({
	icon,
	children,
	...props
}: {
	icon: (_: SVGAttributes<SVGSVGElement>) => JSX.Element;
} & AnchorHTMLAttributes<HTMLAnchorElement>) {
	return (
		<>
			<a
				className="px-$sidebar-1-inset-x flex align-center gap-10 h-36 [&:hover]:bg-$gray-color"
				{...props}
			>
				<Icon className="h-20 w-20" icon={icon} />
				{children}
			</a>
		</>
	);
}

function UserIcon(props: SVGAttributes<SVGSVGElement>) {
	return (
		<svg fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" {...props}>
			<path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
		</svg>
	);
}

interface Sidebar1Props {
	onOpenAuth: () => void;
	onShowFavorites?: () => void;
}

export function Sidebar1({ onOpenAuth, onShowFavorites }: Sidebar1Props) {
	const { currentUser, isAuthenticated, favorites } = useAuth();
	const { logout } = useAuthActions();
	const { iconset } = useContext(SearchContext)!;
	const { start, end } = useContext(DispatchProgressBarContext)!;
	const { setIconset: _setIconset } = useContext(SetSearchContext)!;

	const [pending, startTransition] = useTransition();

	const setIconset = useCallback(
		(iconset: IconsetValue) => {
			const transition = cache.has(iconset)
				? (fn: () => void) => fn()
				: startTransition;
			transition(() => {
				_setIconset(iconset);
			});
		},
		[_setIconset]
	);

	const onceRef = useRef(false);
	useEffect(() => {
		if (!onceRef.current) {
			onceRef.current = true;
			return;
		}
		if (pending) {
			start();
		} else {
			end();
		}
	}, [end, pending, start]);

	return (
		<>
			<section className="py-$inset-y pb-$sidebar-1-inset-y">
				<div className="px-$sidebar-1-inset-x flex flex-col gap-16 h-calc($inset-y_+_$search-bar-height)">
					<div className="flex align-center gap-6">
						<HeroiconsLogomarkIcon className="h-24 w-24 [color]-$trim-color [transform]-translateY(15%)" />
						<HeroiconsLogotextIcon className="h-20 [color]-$hard-fill-color" />
					</div>
					<styled.TypographySans className="[color]-$fill-color">
						<span className="inline-flex align-baseline gap-6">
							<Icon
								className="h-16 w-16 [color]-$hard-fill-color [transform]-translateY(15%)"
								icon={ScaleIcon}
							/>
							MIT-licensed
						</span>{" "}
						open source icons by{" "}
						<a
							className="[color]-$anchor-blue [&:hover]:[text-decoration]-underline"
							href="https://twitter.com/steveschoger"
							rel="noopener noreferrer"
							target="_blank"
						>
							@steveschoger
						</a>
					</styled.TypographySans>
				</div>

				<nav className="flex flex-col gap-16">
					{isAuthenticated ? (
						<div>
							<NavItemTitle>用户: {currentUser?.username}</NavItemTitle>
							<NavItem icon={HeartIcon} onClick={onShowFavorites}>
								收藏夹 ({favorites.length})
							</NavItem>
							<NavItem icon={UserIcon} onClick={logout}>
								退出登录
							</NavItem>
						</div>
					) : (
						<div>
							<NavItemTitle>用户</NavItemTitle>
							<NavItem icon={UserIcon} onClick={onOpenAuth}>
								登录 / 注册
							</NavItem>
						</div>
					)}
				</nav>

				<nav className="flex flex-col gap-16">
					<div>
						<NavItemTitle>VERSION 2</NavItemTitle>
						<NavItem
							icon={LightningIcon.V2_20_solid}
							onClick={(e) => setIconset("v2-16-solid")}
							data-active={iconset === "v2-16-solid"}
						>
							16 PX SOLID
						</NavItem>
						<NavItem
							icon={LightningIcon.V2_20_solid}
							onClick={(e) => setIconset("v2-20-solid")}
							data-active={iconset === "v2-20-solid"}
						>
							20 PX SOLID
						</NavItem>
						<NavItem
							icon={LightningIcon.v2_24_outline}
							onClick={(e) => setIconset("v2-24-outline")}
							data-active={iconset === "v2-24-outline"}
						>
							24 PX OUTLINE
						</NavItem>
						<NavItem
							icon={LightningIcon.v2_24_solid}
							onClick={(e) => setIconset("v2-24-solid")}
							data-active={iconset === "v2-24-solid"}
						>
							24 PX SOLID
						</NavItem>
					</div>
					<div>
						<NavItemTitle>VERSION 1 (LEGACY)</NavItemTitle>
						<NavItem
							icon={LightningIcon.v1_20_solid}
							onClick={(e) => setIconset("v1-20-solid")}
							data-active={iconset === "v1-20-solid"}
						>
							20 PX SOLID
						</NavItem>
						<NavItem
							icon={LightningIcon.v1_24_outline}
							onClick={(e) => setIconset("v1-24-outline")}
							data-active={iconset === "v1-24-outline"}
						>
							24 PX OUTLINE
						</NavItem>
					</div>
				</nav>
			</section>
			<section className="absolute b-0 x-0 py-$sidebar-1-inset-y flex flex-col gap-16 bg-$base-color shadow-$hairline-shadow-t">
				<nav>
					<NavItemTitle>LINKS</NavItemTitle>
					<NavItemLink
						icon={GitHubIcon}
						href="https://github.com/tailwindlabs/heroicons"
						rel="noopener noreferrer"
						target="_blank"
					>
						<styled.TypographySans className="[color]-$fill-color">
							Icons
						</styled.TypographySans>
					</NavItemLink>
					<NavItemLink
						icon={GitHubIcon}
						href="https://github.com/zaydek/heroicons.dev"
						rel="noopener noreferrer"
						target="_blank"
					>
						<styled.TypographySans className="[color]-$fill-color">
							Website
						</styled.TypographySans>
					</NavItemLink>
					<NavItemLink
						icon={FigmaIcon}
						href="https://figma.com/community/file/1143911270904274171"
						rel="noopener noreferrer"
						target="_blank"
					>
						<styled.TypographySans className="[color]-$fill-color">
							File
						</styled.TypographySans>
					</NavItemLink>
					<NavItemLink
						icon={TwitterIcon}
						href={`http://twitter.com/intent/tweet?text=${encodeURI(
							"Check out Heroicons 💯\n\nThanks @steveschoger for designing Heroicons and @username_ZAYDEK for the new heroicons.dev\n\nheroicons.dev"
						)}`}
						rel="noopener noreferrer"
						target="_blank"
					>
						<styled.TypographySans className="[color]-$fill-color">
							<span className="inline-flex align-center gap-6">
								Share on Twitter
								<Icon
									className="h-20 w-20 [stroke-width]-2 [color]-$twitter-blue"
									icon={HeartIcon}
								/>
							</span>
						</styled.TypographySans>
					</NavItemLink>
				</nav>
				<div className="px-$sidebar-1-inset-x">
					<styled.TypographySans className="[color]-$fill-color">
						Looking for even more icons? Check out{" "}
						<a
							className="[color]-$anchor-blue [&:hover]:[text-decoration]-underline"
							href="https://feathericons.dev"
							rel="noopener noreferrer"
							target="_blank"
						>
							feathericons.dev
						</a>
					</styled.TypographySans>
				</div>
				<div className="px-$sidebar-1-inset-x">
					<styled.TypographySans className="[color]-$fill-color">
						Website design and app by{" "}
						<a
							className="[color]-$anchor-blue [&:hover]:[text-decoration]-underline"
							href="https://twitter.com/username_ZAYDEK"
							rel="noopener noreferrer"
							target="_blank"
						>
							@username_ZAYDEK
						</a>
					</styled.TypographySans>
				</div>
				<div className="px-$sidebar-1-inset-x">
					<styled.TypographySmallSans className="[color]-$soft-fill-color">
						Heroicons are{" "}
						<span className="inline-flex align-baseline gap-6">
							MIT-licensed.
							<Icon
								className="h-16 w-16 [color]-$fill-color [transform]-translateY(15%)"
								icon={ScaleIcon}
							/>
						</span>
						You may use them for commercial and personal application without
						attribution.
					</styled.TypographySmallSans>
				</div>
			</section>
		</>
	);
}
