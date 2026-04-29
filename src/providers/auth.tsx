import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { hashPassword, verifyPassword } from "../auth/crypto"
import { storage } from "../auth/storage"
import { Favorite, LoginData, RegisterData, User } from "../auth/types"

export const AuthContext = createContext<{
	currentUser: User | null
	isAuthenticated: boolean
	favorites: Favorite[]
} | null>(null)

export const AuthActionsContext = createContext<{
	register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>
	login: (data: LoginData) => Promise<{ success: boolean; error?: string }>
	logout: () => void
	addFavorite: (iconName: string, iconset: string) => void
	removeFavorite: (iconName: string, iconset: string) => void
	isFavorite: (iconName: string, iconset: string) => boolean
} | null>(null)

function generateId(): string {
	return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

export function AuthProvider({ children }: PropsWithChildren) {
	const [currentUser, setCurrentUser] = useState<User | null>(null)
	const [favorites, setFavorites] = useState<Favorite[]>([])

	useEffect(() => {
		const currentUserId = storage.getCurrentUserId()
		if (currentUserId) {
			const users = storage.getUsers()
			const user = users.find(u => u.id === currentUserId)
			if (user) {
				setCurrentUser(user)
				const allFavorites = storage.getFavorites()
				setFavorites(allFavorites.filter(f => f.userId === user.id))
			}
		}
	}, [])

	const register = useCallback(async (data: RegisterData): Promise<{ success: boolean; error?: string }> => {
		const users = storage.getUsers()
		
		if (users.find(u => u.username === data.username)) {
			return { success: false, error: "用户名已存在" }
		}

		if (data.username.length < 3) {
			return { success: false, error: "用户名至少需要3个字符" }
		}

		if (data.password.length < 6) {
			return { success: false, error: "密码至少需要6个字符" }
		}

		const passwordHash = await hashPassword(data.password)
		const newUser: User = {
			id: generateId(),
			username: data.username,
			passwordHash,
			createdAt: Date.now(),
		}

		users.push(newUser)
		storage.saveUsers(users)

		setCurrentUser(newUser)
		storage.saveCurrentUserId(newUser.id)
		setFavorites([])

		return { success: true }
	}, [])

	const login = useCallback(async (data: LoginData): Promise<{ success: boolean; error?: string }> => {
		const users = storage.getUsers()
		const user = users.find(u => u.username === data.username)

		if (!user) {
			return { success: false, error: "用户名不存在" }
		}

		const isValid = await verifyPassword(data.password, user.passwordHash)
		if (!isValid) {
			return { success: false, error: "密码错误" }
		}

		setCurrentUser(user)
		storage.saveCurrentUserId(user.id)

		const allFavorites = storage.getFavorites()
		setFavorites(allFavorites.filter(f => f.userId === user.id))

		return { success: true }
	}, [])

	const logout = useCallback(() => {
		setCurrentUser(null)
		storage.saveCurrentUserId(null)
		setFavorites([])
	}, [])

	const addFavorite = useCallback((iconName: string, iconset: string) => {
		if (!currentUser) return

		const newFavorite: Favorite = {
			userId: currentUser.id,
			iconName,
			iconset,
			addedAt: Date.now(),
		}

		const allFavorites = storage.getFavorites()
		const exists = allFavorites.find(
			f => f.userId === currentUser.id && f.iconName === iconName && f.iconset === iconset
		)

		if (!exists) {
			allFavorites.push(newFavorite)
			storage.saveFavorites(allFavorites)
			setFavorites(allFavorites.filter(f => f.userId === currentUser.id))
		}
	}, [currentUser])

	const removeFavorite = useCallback((iconName: string, iconset: string) => {
		if (!currentUser) return

		const allFavorites = storage.getFavorites()
		const filtered = allFavorites.filter(
			f => !(f.userId === currentUser.id && f.iconName === iconName && f.iconset === iconset)
		)

		storage.saveFavorites(filtered)
		setFavorites(filtered.filter(f => f.userId === currentUser.id))
	}, [currentUser])

	const isFavorite = useCallback((iconName: string, iconset: string): boolean => {
		if (!currentUser) return false
		return favorites.some(f => f.iconName === iconName && f.iconset === iconset)
	}, [currentUser, favorites])

	return (
		<>
			<AuthContext.Provider
				value={useMemo(
					() => ({
						currentUser,
						isAuthenticated: !!currentUser,
						favorites,
					}),
					[currentUser, favorites]
				)}
			>
				<AuthActionsContext.Provider
					value={useMemo(
						() => ({
							register,
							login,
							logout,
							addFavorite,
							removeFavorite,
							isFavorite,
						}),
						[register, login, logout, addFavorite, removeFavorite, isFavorite]
					)}
				>
					{children}
				</AuthActionsContext.Provider>
			</AuthContext.Provider>
		</>
	)
}

export function useAuth() {
	const context = useContext(AuthContext)
	if (!context) {
		throw new Error("useAuth must be used within AuthProvider")
	}
	return context
}

export function useAuthActions() {
	const context = useContext(AuthActionsContext)
	if (!context) {
		throw new Error("useAuthActions must be used within AuthProvider")
	}
	return context
}
