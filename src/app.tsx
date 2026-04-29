import * as styled from "./css/bindings"

import { useContext, useState } from "react"
import { AriaButton } from "./aria/aria-button"
import { AuthModal } from "./auth-modal"
import { FavoritesList } from "./favorites-list"
import { SearchBar, SearchResults } from "./contents-search"
import { Sidebar1 } from "./contents-sidebar-1"
import { Sidebar2 } from "./contents-sidebar-2"
import { SidebarContext } from "./providers/sidebars"

export function App() {
	const { setSidebar1, setSidebar2 } = useContext(SidebarContext)!
	const [authModalOpen, setAuthModalOpen] = useState(false)
	const [favoritesOpen, setFavoritesOpen] = useState(false)

	return <>
		{!favoritesOpen && (
			<>
				<div className="fixed t-10 l-$sidebar-1-inset-x z-500 [@media_(max-width:_750px)]:[display]-none">
					<AriaButton onClick={e => setSidebar1(curr => !curr)}>
						<styled.TypographySmallCaps className="[color]-$soft-fill-color">
							TOGGLE SIDEBAR
						</styled.TypographySmallCaps>
					</AriaButton>
				</div>
				<div className="fixed t-10 r-$sidebar-2-inset-x z-500 [@media_(max-width:_750px)]:[display]-none">
					<AriaButton onClick={e => setSidebar2(curr => !curr)}>
						<styled.TypographySmallCaps className="[color]-$soft-fill-color">
							TOGGLE SIDEBAR
						</styled.TypographySmallCaps>
					</AriaButton>
				</div>
				<styled.SearchBarContainer>
					<SearchBar />
				</styled.SearchBarContainer>
				<styled.SearchBarMask />
				<styled.MainContainer tag="main">
					<SearchResults onOpenAuth={() => setAuthModalOpen(true)} />
				</styled.MainContainer>
				<styled.Sidebar1 tag="aside">
					<Sidebar1
						onOpenAuth={() => setAuthModalOpen(true)}
						onShowFavorites={() => setFavoritesOpen(true)}
					/>
				</styled.Sidebar1>
				<styled.Sidebar2 tag="aside">
					<Sidebar2 />
				</styled.Sidebar2>
				<styled.Sidebar2Backdrop onClick={e => setSidebar2(false)} />
			</>
		)}
		<FavoritesList
			isOpen={favoritesOpen}
			onClose={() => setFavoritesOpen(false)}
		/>
		<AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
	</>
}
