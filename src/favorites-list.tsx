import * as styled from "./css/bindings"

import { PropsWithChildren, Suspense, useContext } from "react"
import { AriaButton } from "./aria/aria-button"
import { HeartIcon } from "./icon-config"
import { Icon } from "./lib/react/icon"
import { cache } from "./cache"
import { SidebarContext } from "./providers/sidebars"
import { SearchContext, SetSearchConfigContext } from "./providers/state"
import { useAuth, useAuthActions } from "./providers/auth"
import { Favorite } from "./auth/types"

interface FavoritesListProps {
	isOpen: boolean
	onClose: () => void
}

function GridScaffold({ children }: PropsWithChildren) {
	return <>
		<div className="py-$inset-y px-$inset-x grid grid-cols-repeat(auto-fill,_minmax($grid-item-size,_1fr)) gap-y-20 gap-x-10">
			{children}
		</div>
	</>
}

const iconStyles = {
	strokeWidth: "var(--grid-item-icon-stroke-width)",
	transform: `scale(var(--grid-item-icon-scale))`
}

function getFavoritesGroupedByIconset(favorites: Favorite[]): Record<string, Favorite[]> {
	const grouped: Record<string, Favorite[]> = {}
	for (const fav of favorites) {
		if (!grouped[fav.iconset]) {
			grouped[fav.iconset] = []
		}
		grouped[fav.iconset].push(fav)
	}
	return grouped
}

function getIconsetDisplayName(iconset: string): string {
	const parts = iconset.split("-")
	if (parts.length >= 3) {
		const version = parts[0] === "v1" ? "VERSION 1" : "VERSION 2"
		const size = parts[1]
		const style = parts[2].toUpperCase()
		return `${version} - ${size} PX ${style}`
	}
	return iconset
}

function FavoritesSection({
	favorites,
	iconset,
	onClose,
}: {
	favorites: Favorite[]
	iconset: string
	onClose: () => void
}) {
	const { setSidebar2 } = useContext(SidebarContext)!
	const { setSelectedName, setSelectedSvgElement } = useContext(SetSearchConfigContext)!
	const { removeFavorite } = useAuthActions()

	const [manifest, Icon] = cache.get(iconset as any)

	return (
		<>
			<div className="px-$inset-x py-10">
				<styled.TypographyCaps className="[color]-$soft-fill-color">
					{getIconsetDisplayName(iconset)} ({favorites.length})
				</styled.TypographyCaps>
			</div>
			<GridScaffold>
				{favorites.map((fav) => {
					return (
						<div key={`${fav.iconset}-${fav.iconName}`} className="flex flex-col gap-8 relative">
							<AriaButton
								onClick={e => {
									e.stopPropagation()
									removeFavorite(fav.iconName, fav.iconset)
								}}
								className="absolute top-8 right-8 z-10"
							>
								<div className="h-24 w-24 rounded-1e3 flex justify-center align-center
									bg-red-100 shadow-$inset-hairline-shadow">
									<Icon
										className="h-14 w-14 [color]-red-500 fill-red-500"
										icon={HeartIcon}
									/>
								</div>
							</AriaButton>
							<button
								className="flex justify-center align-center h-$grid-item-size w-$grid-item-size"
								onClick={e => {
									setSidebar2(true)
									setSelectedName(fav.iconName)
									setSelectedSvgElement(e.currentTarget.querySelector("svg"))
								}}
							>
								<Icon className="h-32 w-32 [color]-$fill-color" style={iconStyles} name={fav.iconName} />
							</button>
							<div className="flex justify-center align-center h-24">
								<styled.TypographySearchResult className="[color]-$soft-fill-color ellipsis [-webkit-user-select]-all [user-select]-all">
									{fav.iconName}
								</styled.TypographySearchResult>
							</div>
						</div>
					)
				})}
			</GridScaffold>
		</>
	)
}

function EmptyState() {
	return (
		<>
			<div className="flex flex-col items-center justify-center h-64 gap-16">
				<Icon
					className="h-48 w-48 [color]-$soft-fill-color opacity-30"
					icon={HeartIcon}
				/>
				<styled.TypographySans className="[color]-$soft-fill-color text-center">
					还没有收藏的图标
					<br />
					点击图标上的心形按钮来收藏
				</styled.TypographySans>
			</div>
		</>
	)
}

export function FavoritesList({ isOpen, onClose }: FavoritesListProps) {
	const { favorites, isAuthenticated } = useAuth()
	const groupedFavorites = getFavoritesGroupedByIconset(favorites)

	if (!isOpen) return null

	return (
		<>
			<div
				className="fixed inset-0 z-800 flex flex-col bg-$base-color"
			>
				<div className="fixed t-10 l-$sidebar-1-inset-x z-500">
					<AriaButton onClick={onClose}>
						<styled.TypographySmallCaps className="[color]-$soft-fill-color">
							← 返回
						</styled.TypographySmallCaps>
					</AriaButton>
				</div>

				<div className="fixed t-10 r-$sidebar-2-inset-x z-500 flex items-center gap-16">
					<styled.TypographySmallCaps className="[color]-$soft-fill-color">
						收藏夹 ({favorites.length})
					</styled.TypographySmallCaps>
				</div>

				<div className="mt-calc($inset-y_+_$search-bar-height) overflow-y-auto">
					{!isAuthenticated ? (
						<div className="flex flex-col items-center justify-center h-64 gap-16">
							<styled.TypographySans className="[color]-$soft-fill-color text-center">
								请先登录以查看收藏
							</styled.TypographySans>
						</div>
					) : favorites.length === 0 ? (
						<EmptyState />
					) : (
						Object.entries(groupedFavorites).map(([iconset, favs]) => (
							<Suspense key={iconset} fallback={null}>
								<FavoritesSection
									favorites={favs}
									iconset={iconset}
									onClose={onClose}
								/>
							</Suspense>
						))
					)}
				</div>
			</div>
		</>
	)
}
