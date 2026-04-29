import * as styled from "./css/bindings"

import { PropsWithChildren, Suspense, useContext, useEffect, useMemo } from "react"
import { iota } from "./lib/iota"
import { DispatchProgressBarContext } from "./progress-bar"
import { SidebarContext } from "./providers/sidebars"
import { SearchConfigContext, SearchContext, SetSearchConfigContext, SetSearchContext } from "./providers/state"

export function SearchBar() {
	const { search } = useContext(SearchContext)!
	const { setSearch } = useContext(SetSearchContext)!

	return <>
		<div
			//// className="px-calc($search-bar-height_/_4) flex align-center h-$search-bar-height rounded-1e3 bg-$gray-color
			//// 	[&:is(:hover,_:focus-within)]:(bg-$base-color shadow-$inset-hairline-shadow) [&_>_:nth-child(2)]:grow-1"
			className="flex align-center h-$search-bar-height rounded-1e3 bg-$gray-color
				[&:is(:hover,_:focus-within)]:(bg-$base-color shadow-$inset-hairline-shadow) [&_>_:nth-child(1)]:grow-1"
		>
			{/* <div className="flex justify-center align-center h-32 w-32 rounded-1e3 bg-red [@media_(max-width:_750px)]:[display]-none">
				<div className="h-24 w-24 rounded-1e3 bg-white"></div>
			</div> */}
			<styled.TypographySearchBar
				tag="input"
				type="text"
				className="px-calc($search-bar-height_/_2) flex align-center h-$search-bar-height [color]-$fill-color
					[&::placeholder]:[color]-$soft-fill-color"
				placeholder="Search Heroicons"
				value={search}
				onChange={e => setSearch(e.currentTarget.value)}
				autoFocus
			/>
			{/* <div className="flex justify-center align-center h-32 w-32 rounded-1e3 bg-red [@media_(max-width:_750px)]:[display]-none">
				<div className="h-24 w-24 rounded-1e3 bg-white"></div>
			</div> */}
		</div>
	</>
}

function GridScaffold({ children }: PropsWithChildren) {
	return <>
		<div className="py-$inset-y px-$inset-x grid grid-cols-repeat(auto-fill,_minmax($grid-item-size,_1fr)) gap-y-20 gap-x-10">
			{children}
		</div>
	</>
}

const placeholderIconStyles = {
	transform: `scale(var(--grid-item-icon-scale))`
}

const iconStyles = {
	strokeWidth: "var(--grid-item-icon-stroke-width)",
	transform: `scale(var(--grid-item-icon-scale))`
}

function SkeletonFallback() {
	const { searchResults } = useContext(SearchContext)!
	const { start, end } = useContext(DispatchProgressBarContext)!

	useEffect(() => {
		start()
		return () => {
			end()
		}
	}, [end, start])

	return <>
		<GridScaffold>
			{iota(searchResults.length).map(index =>
				<div key={index} className="flex flex-col gap-8">
					<div className="flex justify-center align-center h-$grid-item-size w-$grid-item-size">
						<div className="h-32 w-32 rounded-1e3 bg-$placeholder-color" style={placeholderIconStyles} />
					</div>
					<div className="flex justify-center align-center h-24">
						<div className="h-6 w-67% rounded-1e3 bg-$placeholder-color"></div>
					</div>
				</div>
			)}
		</GridScaffold>
	</>
}

function Highlight({ children, indexes }: PropsWithChildren<{ indexes: readonly [number, number] | null }>) {
	const name = children as string

	if (indexes === null) {
		return <>{name}</>
	} else {
		const parts = [name.slice(0, indexes[0]), name.slice(indexes[0], indexes[1]), name.slice(indexes[1])]
		return <>
			{parts[0]}
			<span className="[color]-$hard-fill-color bg-$highlight-color">
				{parts[1]}
			</span>
			{parts[2]}
		</>
	}
}

export function SearchResults() {
	const { setSidebar2 } = useContext(SidebarContext)!
	const { Icon, searchResults } = useContext(SearchContext)!
	const { selectedNames, batchColor } = useContext(SearchConfigContext)!
	const { setSelectedName, setSelectedSvgElement, toggleIconSelection } = useContext(SetSearchConfigContext)!

	const selectedSet = useMemo(() => new Set(selectedNames), [selectedNames])

	return <>
		<Suspense fallback={<SkeletonFallback />}>
			<GridScaffold>
				{searchResults.map(({ name, indexes }) => {
					const isSelected = selectedSet.has(name)
					return (
						<div key={name} className="flex flex-col gap-8">
							<div className="relative flex justify-center align-center h-$grid-item-size w-$grid-item-size">
								<div
									className="absolute t-8 r-8 w-16 h-16 rounded-1e3 z-10 cursor-pointer flex justify-center align-center"
									style={{ backgroundColor: isSelected ? batchColor : 'transparent', border: isSelected ? 'none' : '2px solid var(--soft-fill-color)' }}
									onClick={e => {
										e.stopPropagation()
										const svgElement = e.currentTarget.parentElement?.querySelector("svg")
										toggleIconSelection(name, svgElement || null)
									}}
								>
									{isSelected && (
										<svg className="w-10 h-10" fill="none" stroke="white" strokeWidth={3} viewBox="0 0 24 24">
											<path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
										</svg>
									)}
								</div>
								<button
									className={`flex justify-center align-center h-$grid-item-size w-$grid-item-size transition-all ${isSelected ? 'ring-2 ring-offset-2' : ''}`}
									style={{
										ringColor: batchColor,
										ringOffsetColor: 'var(--base-color)'
									} as any}
									onClick={e => {
										setSidebar2(true)
										setSelectedName(name)
										setSelectedSvgElement(e.currentTarget.querySelector("svg"))
									}}
								>
									<Icon
										className="h-32 w-32"
										style={{
											...iconStyles,
											color: isSelected ? batchColor : undefined
										}}
										name={name}
									/>
								</button>
							</div>
							<div className="flex justify-center align-center h-24">
								<styled.TypographySearchResult className="[color]-$soft-fill-color ellipsis [-webkit-user-select]-all [user-select]-all">
									<Highlight indexes={indexes}>
										{name}
									</Highlight>
								</styled.TypographySearchResult>
							</div>
						</div>
					)
				})}
			</GridScaffold>
		</Suspense>
	</>
}
