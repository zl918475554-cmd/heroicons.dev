export interface User {
	id: string
	username: string
	passwordHash: string
	createdAt: number
}

export interface Favorite {
	userId: string
	iconName: string
	iconset: string
	addedAt: number
}

export interface AuthState {
	currentUser: User | null
	isAuthenticated: boolean
}

export interface RegisterData {
	username: string
	password: string
}

export interface LoginData {
	username: string
	password: string
}
