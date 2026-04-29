import { User, Favorite } from "./types"

const USERS_KEY = "heroicons_users"
const CURRENT_USER_KEY = "heroicons_current_user"
const FAVORITES_KEY = "heroicons_favorites"

function getUsers(): User[] {
	const data = localStorage.getItem(USERS_KEY)
	return data ? JSON.parse(data) : []
}

function saveUsers(users: User[]): void {
	localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function getCurrentUserId(): string | null {
	return localStorage.getItem(CURRENT_USER_KEY)
}

function saveCurrentUserId(userId: string | null): void {
	if (userId) {
		localStorage.setItem(CURRENT_USER_KEY, userId)
	} else {
		localStorage.removeItem(CURRENT_USER_KEY)
	}
}

function getFavorites(): Favorite[] {
	const data = localStorage.getItem(FAVORITES_KEY)
	return data ? JSON.parse(data) : []
}

function saveFavorites(favorites: Favorite[]): void {
	localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
}

export const storage = {
	getUsers,
	saveUsers,
	getCurrentUserId,
	saveCurrentUserId,
	getFavorites,
	saveFavorites,
}
